/*
  Shared markdown helpers: front matter parsing and a renderer that gives h2/h3
  headings ids, so DocsShell can list them under "On this page".
*/
import { Marked } from 'marked'

// Splits `---` fenced front matter from the body and reads simple `key: value` lines.
export function parseFrontMatter(raw: string): { data: Record<string, string>; body: string } {
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
    if (!match) return { data: {}, body: raw }

    const data: Record<string, string> = {}
    for (const line of match[1].split(/\r?\n/)) {
        const idx = line.indexOf(':')
        if (idx === -1) continue
        const key = line.slice(0, idx).trim()
        // Strip trailing `# comments` and optional surrounding quotes.
        const value = line
            .slice(idx + 1)
            .replace(/\s+#.*$/, '')
            .trim()
            .replace(/^(['"])(.*)\1$/, '$2')
        if (key) data[key] = value
    }
    return { data, body: match[2] }
}

// Reads a `true` / `false` front matter value; anything else gives the fallback.
export function readBoolean(value: string | undefined): boolean | undefined {
    if (value === 'true') return true
    if (value === 'false') return false
    return undefined
}

// Renders markdown to HTML. Heading ids are unique per document; a repeated
// heading gets -2, -3 and so on.
export function renderMarkdown(body: string): string {
    const seen = new Map<string, number>()
    const md = new Marked({
        renderer: {
            heading({ tokens, depth, text }) {
                const inner = this.parser.parseInline(tokens)
                if (depth !== 2 && depth !== 3) return `<h${depth}>${inner}</h${depth}>\n`
                const base =
                    text
                        .toLowerCase()
                        .replace(/<[^>]+>/g, '')
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, '') || 'section'
                const count = (seen.get(base) ?? 0) + 1
                seen.set(base, count)
                const id = count === 1 ? base : `${base}-${count}`
                return `<h${depth} id="${id}">${inner}</h${depth}>\n`
            },
        },
    })
    return md.parse(body, { async: false }) as string
}
