/*
  Site-wide documentation layout: header, chapter sidebar, breadcrumb bar,
  article, prev/next footer and an "On this page" column. Which page is current,
  the breadcrumb and prev/next all come from the site map in src/site.tsx.
*/
import {
    Breadcrumb,
    DocsLayout,
    DocsNav,
    DocsSearch,
    DocsToc,
    PrevNext,
    SiteFooter,
    SiteHeader,
    SkipLink,
} from '@troychaplin/parlour-ui'
import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { links } from '../../data/resume'
import { resolveRoute } from '../../site'
import { ProjectSidebarHeader } from './ProjectSidebarHeader'
import { useInteractive } from '../../lib/useInteractive'
import { metadata } from '../../metadata'

export function DocsShell({ children }: { children: ReactNode }) {
    const { pathname, hash, key } = useLocation()
    const previousKey = useRef(key)
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const route = resolveRoute(pathname)
    const interactive = useInteractive()
    const { path, title, description, canonical } = metadata(pathname, route)
    const hasToc = route.showToc && (!route.headings || route.headings.length >= 2)
    const hasBar = route.showBreadcrumb || hasToc

    useEffect(() => {
        document.title = title
        document.querySelector('meta[name="description"]')?.setAttribute('content', description)
        const link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
        if (canonical) {
            const element = link ?? document.createElement('link')
            element.rel = 'canonical'
            element.href = canonical
            if (!link) document.head.append(element)
        } else {
            link?.remove()
        }
    }, [title, description, canonical])

    // A new page starts at the top, unless the link points at a heading on it.
    useEffect(() => {
        // Wait for a committed navigation, including query changes and history traversal.
        // A cancelled search keeps its input and panel, and initial loads retain browser focus.
        const changed = previousKey.current !== key
        previousKey.current = key
        if (changed) {
            const sidebar = document.getElementById('docs-sidebar')
            if (sidebar?.matches(':popover-open')) sidebar.hidePopover()
        }
        if (hash) {
            document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
        } else {
            if (changed) {
                const heading = document.querySelector<HTMLElement>('main h1') ?? document.getElementById('main')
                if (heading) {
                    heading.tabIndex = -1
                    heading.focus({ preventScroll: true })
                }
            }
            window.scrollTo(0, 0)
        }
    }, [key, hash])

    // Keep searching inside the app instead of a full page load.
    const onSearch = (query: string) => navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search')

    return (
        <>
            <SkipLink />
            <SiteHeader
                siteTitle="troychaplin.work"
                siteTitleAccent="troychaplin"
                maxWidth="alignfull"
                start={<DocsLayout.MenuButton label="Site menu" />}
                navItems={[
                    { href: '/resume', label: 'Resume' },
                    { href: '/wordpress', label: 'WordPress' },
                    { href: '/react', label: 'React & Next.js' },
                    { href: '/labs', label: 'Labs' },
                ]}
            />
            <DocsLayout>
                <DocsLayout.Sidebar
                    isSticky
                    collapse="dropdown"
                    aria-label={route.project ? `${route.project.project.title} docs` : 'Site'}
                >
                    {route.project && <ProjectSidebarHeader project={route.project} />}
                    <DocsSearch
                        action="/search"
                        name="q"
                        label="Search the site"
                        placeholder="Search the site"
                        shortcutHint="⌘K"
                        shortcutKey="k"
                        value={interactive && path === '/search' ? (searchParams.get('q') ?? '') : ''}
                        onSearch={onSearch}
                    />
                    <DocsNav
                        showToggleAll={interactive}
                        variant="simple"
                        label={route.project ? `${route.project.project.title} docs` : 'Site'}
                    >
                        {route.nav.map((chapter) => (
                            <DocsNav.Chapter
                                key={`${route.project?.project.slug ?? 'site'}-${chapter.prefix}`}
                                prefix={chapter.prefix}
                                title={chapter.title}
                            >
                                {chapter.pages.map((page) => (
                                    <DocsNav.Item
                                        key={page.path}
                                        href={page.path}
                                        external={page.external}
                                        status={page.path === route.activePath ? 'current' : 'unread'}
                                    >
                                        {page.title}
                                    </DocsNav.Item>
                                ))}
                            </DocsNav.Chapter>
                        ))}
                    </DocsNav>
                </DocsLayout.Sidebar>

                <DocsLayout.Main>
                    {hasBar && (
                        <DocsLayout.Bar isSticky>
                            {route.showBreadcrumb && <Breadcrumb items={route.breadcrumb} />}
                            {hasToc && (
                                <DocsLayout.TocDropdown>
                                    <DocsToc items={route.headings} auto={!route.headings} />
                                </DocsLayout.TocDropdown>
                            )}
                        </DocsLayout.Bar>
                    )}

                    <DocsLayout.Content contentWidth={route.contentWidth}>{children}</DocsLayout.Content>

                    {(route.prev || route.next) && (
                        <DocsLayout.Footer>
                            <PrevNext prev={route.prev} next={route.next} />
                        </DocsLayout.Footer>
                    )}

                    {hasToc && (
                        <DocsLayout.Toc isSticky>
                            <DocsToc items={route.headings} auto={!route.headings} />
                        </DocsLayout.Toc>
                    )}
                </DocsLayout.Main>
            </DocsLayout>
            <SiteFooter
                name="Troy Chaplin"
                year={import.meta.env.MODE === 'static' ? Number(import.meta.env.VITE_RENDER_YEAR) : undefined}
                text={
                    <>
                        Powered by <a href="https://troychaplin.github.io/parlour-ui/">Parlour UI</a>, an
                        experimental React and WordPress framework
                    </>
                }
                github={links.github}
                wordpress={links.wordpress}
                x={links.x}
                bluesky={links.bluesky}
                linkedin={links.linkedin}
            />
        </>
    )
}
