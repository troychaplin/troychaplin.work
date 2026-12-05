/*
  Builds the "On this page" list from the rendered article: every h2/h3 with an
  id, plus Parlour SectionHeaders given an id. Runs before paint, so the Toc
  column appears with the page instead of popping in after it.
*/
import type { DocsTocItem } from '@troychaplin/parlour-ui'
import { useLayoutEffect, useState } from 'react'

const SELECTOR = 'h2[id], h3[id], .parlour-section-header[id]'

function readHeadings(root: ParentNode): DocsTocItem[] {
    return Array.from(root.querySelectorAll<HTMLElement>(SELECTOR)).map((el) => {
        const heading = el.matches('.parlour-section-header')
            ? el.querySelector<HTMLElement>('.parlour-section-header__title')
            : el
        const label = el.dataset.tocLabel ?? heading?.textContent?.trim() ?? el.id

        return {
            href: `#${el.id}`,
            label,
            level: heading?.tagName === 'H3' ? 3 : 2,
        }
    })
}

const sameItems = (a: DocsTocItem[], b: DocsTocItem[]) =>
    a.length === b.length && a.every((item, i) => item.href === b[i].href && item.label === b[i].label)

export function usePageToc(key: string, rootSelector = '.parlour-docs-layout__flow') {
    const [items, setItems] = useState<DocsTocItem[]>([])

    useLayoutEffect(() => {
        const root = document.querySelector(rootSelector)
        const next = root ? readHeadings(root) : []
        // Reading the rendered DOM is the external system here, so state is set from the effect.
        // oxlint-disable-next-line react/set-state-in-effect
        setItems((prev) => (sameItems(prev, next) ? prev : next))
    }, [key, rootSelector])

    return items
}
