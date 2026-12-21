import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright'
import { preview } from 'vite'

const routes = JSON.parse(readFileSync('dist-static/routes.json', 'utf8'))
// Budget the resources requested by the shell, excluding lazy articles and search.
for (const dir of ['dist', 'dist-static']) {
    const html = readFileSync(dir + '/index.html', 'utf8')
    for (const [ext, budget] of [
        ['js', 140000],
        ['css', 15000],
    ]) {
        const urls = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)]
            .map((match) => match[1])
            .filter((url) => url.endsWith('.' + ext))
        const size = urls.reduce((total, url) => total + gzipSync(readFileSync(dir + url)).length, 0)
        assert.ok(size > 0 && size <= budget, `${dir} ${ext}: ${size} bytes gzip, budget ${budget}`)
        console.log(dir, ext, size, 'bytes gzip')
    }
}
const browser = await chromium.launch()
const errors = []
async function check(mode) {
    const isStatic = mode === 'static'
    const server = await preview({
        mode,
        build: { outDir: isStatic ? 'dist-static' : 'dist' },
        preview: { host: '127.0.0.1', port: 0 },
    })
    const baseURL = server.resolvedUrls.local[0]
    const createPage = async (javaScriptEnabled) => {
        const page = await browser.newPage({ baseURL, javaScriptEnabled, viewport: { width: 390, height: 844 } })
        page.setDefaultTimeout(6000)
        await page.route('https://**/*', (route) =>
            route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }),
        )
        page.on('pageerror', (error) => errors.push([page.url(), error.message]))
        page.on('console', (msg) => {
            if (msg.type() === 'error' && !msg.text().includes('404 (Not Found)'))
                errors.push([page.url(), msg.text()])
        })
        return page
    }

    try {
        const plain = await createPage(false)
        await plain.goto('/docs/block-finder')
        if (isStatic) {
            assert.equal(await plain.title(), 'Block Finder · Troy Chaplin')
            assert.equal(await plain.locator('main table').count(), 6)
            assert.equal(await plain.locator('main pre').count(), 13)
            assert.ok((await plain.locator('main a[href="#requirements"]').count()) > 0)
            assert.equal(await plain.locator('.parlour-docs-nav__toggle-all').count(), 0)
            await plain.getByRole('button', { name: 'Site menu' }).click()
            await plain.getByRole('searchbox').waitFor()
            await plain.goto('/search?q=finder')
            await plain.locator('main a[href="/docs/block-finder"]').first().waitFor()
            await plain.locator('main a[href="/docs/block-finder"]').first().click()
            await plain.locator('main #requirements').waitFor()
            assert.equal((await plain.goto('/missing-doc')).status(), 404)
            assert.match(await plain.locator('main h1').innerText(), /not\s+found/i)
        } else {
            assert.equal(await plain.locator('#root').innerHTML(), '')
        }
        await plain.close()
        const page = await createPage(true)
        for (const route of routes) {
            const response = await page.goto(route.path)
            assert.equal(response.status(), 200)
            if (isStatic) {
                const source = await response.text()
                assert.equal(source.match(/<h1[ >]/g)?.length, 1, route.path)
                assert.ok(source.includes(`rel="canonical" href="${route.canonical}"`))
                for (const item of route.headings) assert.ok(source.includes(`id="${item.href.slice(1)}"`))
            }
            await page.locator('.parlour-docs-nav__toggle-all').waitFor({ state: 'attached' })
            assert.equal(await page.locator('main h1').count(), 1, route.path)
            assert.equal(await page.title(), route.title)
            assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), route.canonical)
            assert.equal(
                await page.locator('meta[name="description"]').getAttribute('content'),
                route.description,
            )
            for (const item of route.headings) assert.equal(await page.locator('main ' + item.href).count(), 1)
            assert.deepEqual(errors, [])
        }
        await page.goto('/search/?q=finder')
        await page.locator('main [role=status]').waitFor()
        await page.evaluate(() => {
            window.sameDocument = true
        })
        await page.locator('main a[href="/docs/block-finder"]').first().click()
        await page.locator('main h1:focus').waitFor()
        assert.equal(await page.evaluate(() => window.sameDocument), true)
        assert.equal(await page.title(), 'Block Finder · Troy Chaplin')
        await page.goBack()
        await page.locator('main [role=status]').waitFor()
        await page.goto('/docs/block-finder/#requirements')
        await page.locator('.parlour-docs-nav__toggle-all').waitFor({ state: 'attached' })
        await page.waitForFunction(() => {
            const rect = document.getElementById('requirements')?.getBoundingClientRect()
            return rect && rect.top < innerHeight && rect.bottom > 0
        })
        assert.equal((await page.goto('/docs/missing-project')).status(), isStatic ? 404 : 200)
        await page.locator('main h1').waitFor()
        assert.equal(await page.locator('link[rel="canonical"]').count(), 0)
        await page.close()
        assert.deepEqual(errors, [])
        console.log(mode, routes.length, 'routes, search, navigation, anchors and missing pages passed')
    } finally {
        await server.close()
    }
}
try {
    await check('static')
    await check('production')
} finally {
    await browser.close()
}
