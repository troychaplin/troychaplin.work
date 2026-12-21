import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

const outDir = resolve('dist-static')
const mode = 'static'
// Capture once so a later visit across a year boundary still hydrates the footer.
process.env.VITE_RENDER_YEAR = String(new Date().getUTCFullYear())
await build({ mode, build: { outDir } })
// Keep server modules outside the published directory, including when rendering fails.
await mkdir(resolve('node_modules/.tmp'), { recursive: true })
const server = await mkdtemp(resolve('node_modules/.tmp/prerender-'))
try {
    await build({
        mode,
        publicDir: false,
        build: {
            ssr: 'src/entry-server.tsx',
            outDir: server,
            rollupOptions: { output: { entryFileNames: 'render.mjs' } },
        },
    })
    const { routes, render } = await import(pathToFileURL(join(server, 'render.mjs')))
    const template = await readFile(join(outDir, 'index.html'), 'utf8')
    const root = '<div id="root"></div>'
    const metadata = /<meta name="description"[^>]*>\s*<title>[^<]*<\/title>/
    if (!template.includes(root) || !metadata.test(template)) throw new Error('Unexpected index.html template')
    for (const { path } of [...routes, { path: '/404' }]) {
        const { head, html } = await render(path)
        const file = path === '/404' ? join(outDir, '404.html') : join(outDir, path, 'index.html')
        await mkdir(dirname(file), { recursive: true })
        const document = template
            .replace(metadata, () => head)
            .replace(root, () => `<div id="root" data-static>${html}</div>`)
        await writeFile(file, document)
    }
    await writeFile(join(outDir, 'routes.json'), JSON.stringify(routes, null, 2) + '\n')
    console.log(`Rendered ${routes.length} routes and 404.html`)
} finally {
    await rm(server, { recursive: true, force: true })
}
