/*
  Client-side search over the site map, and every project page (overviews and docs).
  Small enough that a plain substring match over a few fields does the job.
*/
import {
    ContentList,
    ContentListBody,
    ContentListExcerpt,
    ContentListItem,
    ContentListLabel,
    ContentListMeta,
    ContentListTitle,
    HeroHeader,
} from '@troychaplin/parlour-ui'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { getSection } from '../data/projects'
import { docsProjects } from '../lib/docs'
import { allPages } from '../site'

interface Entry {
    href: string
    title: string
    label: string
    excerpt?: string
    text: string
}

function buildIndex(): Entry[] {
    const pages: Entry[] = allPages.map((page) => ({
            href: page.path,
            title: page.title,
            label: page.chapter.title,
            excerpt: page.description,
            text: [page.title, page.description, ...(page.keywords ?? [])].join(' '),
        }))

    const docs: Entry[] = docsProjects.flatMap((project) =>
        project.pages.map((page) => ({
            href: page.path,
            title: page.title,
            label: page === project.overview ? getSection(project.project.section).title : `${project.title} docs`,
            excerpt: page.description,
            text: [project.title, project.project.type, page.title, page.description, page.text].join(' '),
        })),
    )

    return [...pages, ...docs]
}

export function Search() {
    const [params] = useSearchParams()
    const query = params.get('q')?.trim() ?? ''
    const index = useMemo(() => buildIndex(), [])

    const results = useMemo(() => {
        const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
        if (terms.length === 0) return []
        return index.filter((entry) => {
            const haystack = entry.text.toLowerCase()
            return terms.every((term) => haystack.includes(term))
        })
    }, [index, query])

    return (
        <>
            <HeroHeader prefix="Search" title={query ? `“${query}”` : 'Search'} />
            {!query && <p>Type in the search box in the sidebar to find pages, projects and docs.</p>}
            {query && results.length === 0 && <p>Nothing matched. Try a shorter or different word.</p>}
            {results.length > 0 && (
                <>
                    <p role="status">
                        {results.length} result{results.length === 1 ? '' : 's'}
                    </p>
                    <ContentList>
                        {results.map((entry) => (
                            <ContentListItem key={`${entry.label}-${entry.href}-${entry.title}`}>
                                <ContentListMeta>
                                    <ContentListLabel color="muted">{entry.label}</ContentListLabel>
                                </ContentListMeta>
                                <ContentListBody>
                                    <ContentListTitle level={2} href={entry.href}>
                                        {entry.title}
                                    </ContentListTitle>
                                    {entry.excerpt && <ContentListExcerpt>{entry.excerpt}</ContentListExcerpt>}
                                </ContentListBody>
                            </ContentListItem>
                        ))}
                    </ContentList>
                </>
            )}
        </>
    )
}
