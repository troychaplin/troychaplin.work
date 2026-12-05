/*
  Turns the HTML that renderMarkdown() produces into React, swapping plain
  elements for Parlour components. Markdown stays markdown: a fenced code block
  becomes a CodeBlock without the author writing any JSX.

  Elements stay direct children of the article (no wrapper divs), so the docs
  flow spacing and "On this page" heading scan see the same structure as before.
*/
import { CodeBlock } from '@troychaplin/parlour-ui'
import parse, { Element, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser'
import type { ReactNode } from 'react'

// The decoded text inside a parsed node. marked escapes code, the parser decodes
// it, and React escapes it again when CodeBlock renders.
function textOf(node: DOMNode): string {
    if (node.type === 'text') return node.data
    if (node instanceof Element) return node.children.map((child) => textOf(child as DOMNode)).join('')
    return ''
}

const options: HTMLReactParserOptions = {
    replace(node) {
        if (!(node instanceof Element)) return undefined

        // ```bash fences render as <pre><code class="language-bash">.
        if (node.name === 'pre') {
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

        // Tables render as plain <table> until Parlour has a Table component;
        // map node.name === 'table' to it here.

        return undefined
    },
}

export function renderDocsHtml(html: string): ReactNode {
    return parse(html, options)
}
