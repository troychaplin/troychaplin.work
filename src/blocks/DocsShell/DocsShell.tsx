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
import { useEffect, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { links } from '../../data/resume'
import { resolveRoute } from '../../site'
import { ProjectSidebarHeader } from './ProjectSidebarHeader'

const SITE_NAME = 'Troy Chaplin'

export function DocsShell({ children }: { children: ReactNode }) {
    const { pathname, hash } = useLocation()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const route = resolveRoute(pathname)
    // DocsToc builds the list from the article's headings and hides itself, and the
    // Toc column and dropdown with it, when there are fewer than two.
    const hasToc = route.showToc
    const hasBar = route.showBreadcrumb || hasToc

    useEffect(() => {
        document.title = pathname === '/' ? SITE_NAME : `${route.title} · ${SITE_NAME}`
    }, [pathname, route.title])

    // A new page starts at the top, unless the link points at a heading on it.
    useEffect(() => {
        if (hash) {
            document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
        } else {
            window.scrollTo(0, 0)
        }
    }, [pathname, hash])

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
                        value={pathname === '/search' ? (searchParams.get('q') ?? '') : ''}
                        onSearch={onSearch}
                    />
                    <DocsNav variant="simple" label={route.project ? `${route.project.project.title} docs` : 'Site'}>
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
                                    <DocsToc auto />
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
                            <DocsToc auto />
                        </DocsLayout.Toc>
                    )}
                </DocsLayout.Main>
            </DocsLayout>
            <SiteFooter
                name={SITE_NAME}
                text={
                    <>
                        Powered by{' '}
                        <a href="https://troychaplin.github.io/parlour-ui/">Parlour UI</a>, an experimental React
                        and WordPress framework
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
