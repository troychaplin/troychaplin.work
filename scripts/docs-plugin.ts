import { globSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { htmlToDOM, type DOMNode } from 'html-react-parser'
import type { Plugin } from 'vite'
import { parseFrontMatter, renderMarkdown } from '../src/lib/markdown.ts'

function textOf(nodes: DOMNode[]): string {
    return nodes
        .map((node) => {
            if (node.type === 'text') return node.data
            return 'children' in node ? textOf(node.children as DOMNode[]) : ''
        })
        .join('')
}

// Compile Markdown in Vite. Only navigation data belongs in the entry chunk.
export function docsPlugin(): Plugin {
    const root = resolve('src/content/docs')
    const catalogue = resolve('src/data/projects.json')
    const modules = new Map<string, string>()
    let production = false
    return {
        name: 'project-docs',
        configResolved(config) {
            production = config.isProduction
        },
        resolveId(id) {
            if (id === 'virtual:docs' || id === 'virtual:search-text' || id.startsWith('virtual:article/')) {
                return '\0' + id
            }
        },
        load(id) {
            if (!id.startsWith('\0virtual:')) return
            if (!modules.size) {
                this.addWatchFile(catalogue)
                const projects: { slug: string; draft?: boolean }[] = JSON.parse(readFileSync(catalogue, 'utf8'))
                const folders = new Map<string, string>()
                const entries: string[] = []
                const search: Record<string, string> = {}
                for (const relative of globSync('**/*.md', { cwd: root }).sort()) {
                    const file = relative.replaceAll('\\', '/')
                    const slug = file.split('/')[0].replace(/^\d+[-_]/, '')
                    const project = projects.find((entry) => entry.slug === slug)
                    if (!project) throw new Error(`Unknown documentation project: ${file}`)
                    if (production && project.draft) continue
                    const folder = file.split('/')[0]
                    if (folders.has(slug) && folders.get(slug) !== folder) {
                        throw new Error(`Duplicate documentation project folder: ${folder}`)
                    }
                    folders.set(slug, folder)
                    const path = resolve(root, relative)
                    this.addWatchFile(path)
                    const { data, body } = parseFrontMatter(readFileSync(path, 'utf8'))
                    const html = renderMarkdown(body)
                    const nodes = htmlToDOM(html)
                    const headings = nodes.flatMap((node) =>
                        node.type === 'tag' && /^h[23]$/.test(node.name) && node.attribs.id
                            ? [
                                  {
                                      href: '#' + node.attribs.id,
                                      label: textOf(node.children as DOMNode[]).trim(),
                                      level: Number(node.name[1]),
                                  },
                              ]
                            : [],
                    )
                    const meta = { file, data, headings, hasBody: Boolean(body.trim()) }
                    const key = 'virtual:article/' + file
                    modules.set('\0' + key, 'export default ' + JSON.stringify(html))
                    entries.push(
                        `{ ...${JSON.stringify(meta)}, load: () => import(${JSON.stringify(key)}).then(m => m.default) }`,
                    )
                    search[file] = textOf(nodes).replace(/\s+/g, ' ').trim()
                }
                modules.set('\0virtual:search-text', 'export default ' + JSON.stringify(search))
                modules.set('\0virtual:docs', 'export default [' + entries.join(',') + ']')
            }
            return modules.get(id)
        },
        configureServer(server) {
            // Markdown files are read directly, so include new and removed pages in dev too.
            server.watcher.on('all', (event, file) => {
                if (!['add', 'unlink', 'change'].includes(event)) return
                if (file !== catalogue && !(file.startsWith(root + '/') && file.endsWith('.md'))) return
                modules.clear()
                server.moduleGraph.invalidateAll()
                server.ws.send({ type: 'full-reload' })
            })
        },
    }
}
