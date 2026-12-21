/*
  The site map. Chapters and pages here drive the sidebar nav, the routes, the
  breadcrumb, prev/next links and the search index. Add a page by adding an
  entry; the order here is the reading order.

  Project docs under /docs/<project> come from markdown in src/content/docs
  (see src/lib/docs.ts) and swap the sidebar to that project's own chapters.
*/
import type { ReactNode } from 'react'
import { getSection, projectPath, projectsIn, sections, type Project, type SectionInfo } from './data/projects'
import { findDocsPage, sectionTitle, type DocsPage } from './lib/docs'
import { About } from './pages/About'
import { Overview } from './pages/Overview'
import { Experience } from './pages/resume/Experience'
import { OpenSource } from './pages/resume/OpenSource'
import { Skills } from './pages/resume/Skills'
import { Summary } from './pages/resume/Summary'
import { SectionPage } from './pages/SectionPage'

export type ContentWidth = 'aligncontent' | 'alignwide'

export interface SitePage {
    path: string
    title: string
    description?: string
    keywords?: string[]
    // Width of the article column. Defaults to 'alignwide'; use 'aligncontent' for prose.
    contentWidth?: ContentWidth
    // Show the breadcrumb in the bar above the article. Defaults to true.
    breadcrumb?: boolean
    // Show "On this page" (column and dropdown) when the page has 2+ headings. Defaults to false.
    toc?: boolean
    element: ReactNode
}

export interface SiteChapter {
    prefix: string
    title: string
    pages: SitePage[]
    // Sidebar-only links to other sites, listed after the chapter's pages.
    // They have no route, breadcrumb or prev/next entry.
    externalLinks?: { href: string; title: string }[]
}

export const chapters: SiteChapter[] = [
    {
        prefix: '00',
        title: 'Start here',
        externalLinks: [{ href: 'https://troychaplin.ca', title: 'Writing' }],
        pages: [
            {
                path: '/',
                title: 'Overview',
                description: 'Plugins, projects and open source contributions.',
                breadcrumb: false,
                element: <Overview />,
            },
            {
                path: '/about',
                title: 'About',
                description: 'Who I am, how I like to work and where to find me.',
                keywords: ['contact', 'github', 'linkedin', 'bluesky'],
                element: <About />,
            },
        ],
    },
    {
        prefix: '01',
        title: 'Resume',
        pages: [
            {
                path: '/resume',
                title: 'Summary',
                description: 'The short version: role, focus and highlights.',
                keywords: ['resume', 'cv'],
                element: <Summary />,
            },
            {
                path: '/resume/experience',
                title: 'Experience',
                description: 'Roles and what I did in them.',
                keywords: ['jobs', 'employment', 'history'],
                element: <Experience />,
            },
            {
                path: '/resume/skills',
                title: 'Skills',
                description: 'Languages, platforms and practices.',
                keywords: ['php', 'react', 'typescript', 'accessibility'],
                element: <Skills />,
            },
            {
                path: '/resume/open-source',
                title: 'Open source',
                description: 'WordPress.org plugins, npm packages and community work.',
                keywords: ['wordpress.org', 'npm', 'github', 'community'],
                element: <OpenSource />,
            },
        ],
    },
]

const sectionPath = (section: SectionInfo) => `/${section.slug}`

// One overview page per project section; the projects themselves are nav-only
// entries that point at their docs.
const sectionChapters: SiteChapter[] = sections.map((section, i) => ({
    prefix: String(i + 2).padStart(2, '0'),
    title: section.title,
    pages: [
        {
            path: sectionPath(section),
            title: section.title,
            description: section.intro,
            keywords: section.keywords,
            element: <SectionPage section={section} />,
        },
    ],
}))

chapters.push(...sectionChapters)

interface FlatPage extends SitePage {
    chapter: SiteChapter
}

export const allPages: FlatPage[] = chapters.flatMap((chapter) =>
    chapter.pages.map((page) => ({ ...page, chapter })),
)

// What the sidebar renders: the main chapters or one project's sections.
export interface NavChapter {
    prefix: string
    title: string
    // `external` entries point at another site and open as plain links.
    pages: { path: string; title: string; external?: boolean }[]
}

const mainNav: NavChapter[] = [
    ...chapters
        .filter((chapter) => !sectionChapters.includes(chapter))
        .map(({ prefix, title, pages, externalLinks = [] }) => ({
            prefix,
            title,
            pages: [
                ...pages.map(({ path, title: pageTitle }) => ({ path, title: pageTitle })),
                ...externalLinks.map(({ href, title: linkTitle }) => ({
                    path: href,
                    title: linkTitle,
                    external: true,
                })),
            ],
        })),
    ...sections.map((section, i) => ({
        prefix: sectionChapters[i].prefix,
        title: section.title,
        pages: [
            { path: sectionPath(section), title: 'Overview' },
            ...projectsIn(section.id).map((project) => ({ path: projectPath(project), title: project.title })),
        ],
    })),
]

export interface SidebarProject {
    project: Project
    section: SectionInfo
    sectionPath: string
}

export interface Crumb {
    label: string
    href?: string
}

export interface RouteInfo {
    title: string
    description?: string
    headings?: DocsPage['headings']
    // The sidebar entry to mark as current.
    activePath?: string
    contentWidth: ContentWidth
    breadcrumb: Crumb[]
    showBreadcrumb: boolean
    showToc: boolean
    prev?: { href: string; label: string }
    next?: { href: string; label: string }
    nav: NavChapter[]
    // Set inside project docs: shown above the search in the sidebar.
    project?: SidebarProject
}

const link = (page?: { path: string; title: string }) =>
    page ? { href: page.path, label: page.title } : undefined

const pad = (n: number) => String(n).padStart(2, '0')

function chapterCrumb(chapter: SiteChapter, currentPath: string): Crumb {
    const first = chapter.pages[0]
    return first.path === currentPath
        ? { label: chapter.title }
        : { label: chapter.title, href: first.path }
}

export function normalizePath(pathname: string) {
    return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
}

function resolveDocs(path: string): RouteInfo | undefined {
    const found = findDocsPage(path)
    if (!found) return undefined
    const { project: docs, page, index } = found
    const section = getSection(docs.project.section)

    const breadcrumb: Crumb[] = [{ label: section.title, href: sectionPath(section) }]
    if (page === docs.overview) {
        breadcrumb.push({ label: docs.title })
    } else {
        breadcrumb.push({ label: docs.title, href: docs.overview.path })
        if (page.sectionSlug) breadcrumb.push({ label: sectionTitle(docs, page.sectionSlug) })
        breadcrumb.push({ label: page.title })
    }

    const shared = {
        title: page === docs.overview ? docs.title : `${page.title} · ${docs.title}`,
        activePath: page.path,
        description: page.description || docs.project.description,
        headings: page.headings,
        contentWidth: 'alignwide' as const,
        breadcrumb,
        showBreadcrumb: page.showBreadcrumb,
        showToc: page.showToc,
    }

    // Single-page projects stay in the main sidebar and step through their section.
    if (!docs.isMultiPage) {
        const siblings = [
            { path: sectionPath(section), title: `${section.title} overview` },
            ...projectsIn(section.id).map((p) => ({ path: projectPath(p), title: p.title })),
        ]
        const at = siblings.findIndex((p) => p.path === page.path)
        return { ...shared, prev: link(siblings[at - 1]), next: link(siblings[at + 1]), nav: mainNav }
    }

    return {
        ...shared,
        prev: link(docs.pages[index - 1]),
        next: link(docs.pages[index + 1]),
        nav: docs.sections.map((s, i) => ({
            prefix: pad(i),
            title: s.title,
            pages: s.pages.map((p) => ({ path: p.path, title: p.navTitle })),
        })),
        project: { project: docs.project, section, sectionPath: sectionPath(section) },
    }
}

// A section overview leads into its first project rather than the next section.
function nextAfter(page: FlatPage, fallback?: FlatPage) {
    const section = sections.find((sec) => sectionPath(sec) === page.path)
    const first = section && projectsIn(section.id)[0]
    return first ? { path: projectPath(first), title: first.title } : fallback
}

export function resolveRoute(pathname: string): RouteInfo {
    const path = normalizePath(pathname)
    const index = allPages.findIndex((page) => page.path === path)

    if (index !== -1) {
        const page = allPages[index]
        const crumbs = [chapterCrumb(page.chapter, path)]
        if (page.chapter.pages[0].path !== path) crumbs.push({ label: page.title })

        return {
            title: page.title,
            activePath: page.path,
            description: page.description,
            contentWidth: page.contentWidth ?? 'alignwide',
            breadcrumb: crumbs,
            showBreadcrumb: page.breadcrumb ?? true,
            showToc: page.toc ?? false,
            prev: link(allPages[index - 1]),
            next: link(nextAfter(page, allPages[index + 1])),
            nav: mainNav,
        }
    }

    const docs = path.startsWith('/docs/') ? resolveDocs(path) : undefined
    if (docs) return docs

    if (path === '/search') {
        return {
            title: 'Search',
            description: 'Search or browse the site and project documentation.',
            contentWidth: 'alignwide',
            breadcrumb: [{ label: 'Search' }],
            showBreadcrumb: true,
            showToc: false,
            nav: mainNav,
        }
    }

    return {
        title: 'Page not found',
        contentWidth: 'alignwide',
        breadcrumb: [{ label: 'Page not found' }],
        showBreadcrumb: true,
        showToc: false,
        nav: mainNav,
    }
}
