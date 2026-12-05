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
import { useEffect, type FormEvent, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { links } from '../../data/resume'
import { resolveRoute } from '../../site'
import { ProjectSidebarHeader } from './ProjectSidebarHeader'
import { usePageToc } from './usePageToc'
import { SiteNavItem } from './SiteNavItem'

const SITE_NAME = 'Troy Chaplin'

export function DocsShell({ children }: { children: ReactNode }) {
    const { pathname, hash } = useLocation()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const route = resolveRoute(pathname)
    const toc = usePageToc(pathname)
    const hasToc = route.showToc && toc.length > 1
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
    const onSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const query = new FormData(event.currentTarget).get('q')?.toString().trim() ?? ''
        navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search')
    }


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
                        defaultValue={pathname === '/search' ? (searchParams.get('q') ?? '') : undefined}
                        key={pathname === '/search' ? searchParams.get('q') : 'search'}
                        onSubmit={onSearch}
                    />
                    <DocsNav label={route.project ? `${route.project.project.title} docs` : 'Site'}>
                        {route.nav.map((chapter) => (
                            <DocsNav.Chapter
                                key={`${route.project?.project.slug ?? 'site'}-${chapter.prefix}`}
                                prefix={chapter.prefix}
                                title={chapter.title}
                                progress={String(chapter.pages.length)}
                                progressLabel={`${chapter.pages.length} pages`}
                            >
                                {chapter.pages.map((page) => (
                                    <SiteNavItem
                                        key={page.path}
                                        href={page.path}
                                        status={page.path === route.activePath ? 'current' : 'unread'}
                                    >
                                        {page.title}
                                    </SiteNavItem>
                                ))}
                            </DocsNav.Chapter>
                        ))}
                    </DocsNav>
                </DocsLayout.Sidebar>

                <DocsLayout.Main>
                    {hasBar && (
                        <DocsLayout.Bar isSticky>
                            {/* Empty span keeps the dropdown on the right when the breadcrumb is off. */}
                            {route.showBreadcrumb ? <Breadcrumb items={route.breadcrumb} /> : <span />}
                            {hasToc && (
                                <DocsLayout.TocDropdown>
                                    <DocsToc items={toc} />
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
                            <DocsToc items={toc} />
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
