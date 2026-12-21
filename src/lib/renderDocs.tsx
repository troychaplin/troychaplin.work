/*
  Turns the HTML that renderMarkdown() produces into React, swapping plain
  elements for Parlour components. Markdown stays markdown: a fenced code block
  becomes a CodeBlock and a pipe table becomes a Table, without the author
  writing any JSX.

  Elements stay direct children of the article (no wrapper divs other than the
  ones the components render), so the docs flow spacing and "On this page"
  heading scan see the same structure as before.
*/
import {
    CodeBlock,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@troychaplin/parlour-ui'
import parse, { domToReact, Element, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser'
import type { ReactNode } from 'react'

// The decoded text inside a parsed node. marked escapes code, the parser decodes
// it, and React escapes it again when CodeBlock renders.
function textOf(node: DOMNode): string {
    if (node.type === 'text') return node.data
    if (node instanceof Element) return node.children.map((child) => textOf(child as DOMNode)).join('')
    return ''
}

// Markdown column alignment (`:---:`, `---:`) arrives as align="center|right".
const alignments = { left: 'start', center: 'center', right: 'end' } as const

function alignOf(node: Element) {
    return alignments[node.attribs.align as keyof typeof alignments]
}

// marked puts newlines between table elements. React warns about text nodes
// inside <table>, <thead>, <tbody> and <tr>, so only element children are kept.
const elementsOf = (node: Element) => node.children.filter((child) => child instanceof Element) as DOMNode[]

const options: HTMLReactParserOptions = {
    replace(node) {
        if (!(node instanceof Element)) return undefined
        const children = () => domToReact(node.children as DOMNode[], options)
        const rows = () => domToReact(elementsOf(node), options)

        switch (node.name) {
            // ```bash fences render as <pre><code class="language-bash">.
            case 'pre': {
                const code = node.children.find(
                    (child): child is Element => child instanceof Element && child.name === 'code',
                )
                if (!code) return undefined
                const language = code.attribs.class?.match(/language-(\S+)/)?.[1]
                return (
                    <CodeBlock
                        code={textOf(code).replace(/\n$/, '')}
                        borderRadius="md"
                        data-language={language}
                    />
                )
            }
            case 'table': {
                // Keep authored captions. Pipe tables use their preceding section heading.
                if (node.children.some((child) => child instanceof Element && child.name === 'caption')) {
                    return <Table>{rows()}</Table>
                }
                for (let sibling = node.prev; sibling; sibling = sibling.prev) {
                    if (sibling instanceof Element && /^h[1-6]$/.test(sibling.name)) {
                        const caption = textOf(sibling).trim()
                        if (caption) return <Table caption={caption} hideCaption>{rows()}</Table>
                    }
                }
                const header = node.children.find((child) => child instanceof Element && child.name === 'thead')
                const columns = header && textOf(header as DOMNode).trim().split(/\n+/).join(', ')
                return <Table caption={columns || 'Data table'} hideCaption>{rows()}</Table>
            }
            case 'thead':
                return <TableHead>{rows()}</TableHead>
            case 'tbody':
                return <TableBody>{rows()}</TableBody>
            case 'tr':
                return <TableRow>{rows()}</TableRow>
            case 'th':
                return <TableHeader align={alignOf(node)}>{children()}</TableHeader>
            case 'td':
                return <TableCell align={alignOf(node)}>{children()}</TableCell>
            default:
                return undefined
        }
    },
}

export function renderDocsHtml(html: string): ReactNode {
    return parse(html, options)
}
