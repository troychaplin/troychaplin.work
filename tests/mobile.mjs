import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'
import { preview } from 'vite'

const mode = process.argv[2] ?? 'production'
const server = await preview({
    mode,
    build: { outDir: mode === 'static' ? 'dist-static' : 'dist' },
    preview: { host: '127.0.0.1', port: 0 },
})
let browser
try {
    browser = await chromium.launch()
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    page.setDefaultTimeout(5000)
    await page.route('https://**/*', (route) => route.abort())
    await page.goto(new URL('/docs/block-finder', server.resolvedUrls.local[0]).href)
    await page.getByRole('table', { name: 'Requirements' }).waitFor()
    await page.locator('.parlour-docs-nav__toggle-all').waitFor({ state: 'attached' })
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') })
    const violations = await page.evaluate(async () => (await window.axe.run()).violations.map(v => v.id))
    assert.deepEqual(violations, [])
    const table = page.getByRole('region', { name: 'Where it looks' })
    await table.focus()
    await page.keyboard.press('ArrowRight')
    await page.waitForFunction(el => el.scrollLeft > 0, await table.elementHandle())

    const search = page.getByRole('searchbox')
    const open = async () => {
        await search.waitFor({ state: 'hidden' })
        await page.keyboard.press('Control+k')
        await search.waitFor()
        assert.ok(await search.evaluate(el => el === document.activeElement))
    }
    const checkNavigation = async (query) => {
        await page.waitForURL('**/search?q=' + query)
        await page.locator('main h1:focus').waitFor()
        assert.equal(await page.locator('#docs-sidebar:popover-open').count(), 0)
        assert.ok((await page.locator('main h1').innerText()).includes(query))
    }

    await open()
    await search.fill('finder')
    await search.evaluate(el => el.form.addEventListener('submit', event => event.preventDefault(), { once: true }))
    await search.press('Enter')
    assert.equal(await page.locator('#docs-sidebar:popover-open').count(), 1)
    await search.press('Enter')
    await checkNavigation('finder')
    await page.getByRole('status').first().waitFor()
    await open()
    await search.fill('react')
    await search.press('Enter')
    await checkNavigation('react')
    await open()
    await page.goBack()
    await checkNavigation('finder')
    await page.goForward()
    await checkNavigation('react')
    await page.goBack()
    await page.goBack()
    await page.locator('main h1:focus').waitFor()
    assert.equal(new URL(page.url()).pathname, '/docs/block-finder')
    await page.goto(new URL('/resume/experience', server.resolvedUrls.local[0]).href)
    await page.locator('main h1').waitFor()
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') })
    assert.deepEqual(await page.evaluate(async () => (await window.axe.run()).violations.map(v => v.id)), [])
    console.log('Mobile tables, axe, search and history focus passed')
} finally {
    await browser?.close()
    await server.close()
}
