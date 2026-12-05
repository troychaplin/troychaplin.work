/*
  Project documentation loader. Every project in the catalogue
  (src/data/projects.json) gets an overview page at /docs/<slug>. Markdown in
  src/content/docs/<slug>/ adds to it:

    src/content/docs/<project>/index.md               → body of the overview page (optional)
    src/content/docs/<project>/01-intro.md            → /docs/<project>/intro ("Start here")
    src/content/docs/<project>/02-user-guide/index.md → section title, plus a landing page if it has a body
    src/content/docs/<project>/02-user-guide/01-x.md  → /docs/<project>/user-guide/x

  A leading number (`01-`) sets the order and is dropped from the URL.

  A project with only an overview is a single-page project and keeps the main
  sidebar; one with more pages gets its own sidebar of chapters.
*/
import { projects, type Project } from '../data/projects'
import catalogue from '../data/projects.json'
import { parseFrontMatter, readBoolean, renderMarkdown } from './markdown'

export interface DocsPage {
    path: string
    title: string
    // Label in the sidebar; defaults to the title.
    navTitle: string
    description?: string
    html: string
    // Plain text of the page, for search.
    text: string
    showToc: boolean
    showBreadcrumb: boolean
    projectSlug: string
    sectionSlug: string
}

export interface DocsSection {
    slug: string
    title: string
    pages: DocsPage[]
}

export interface DocsProject {
    slug: string
    title: string
    project: Project
    overview: DocsPage
    // True when the overview has written content (an index.md with a body).
    hasOverviewContent: boolean
    // More than the overview page: the project gets its own sidebar.
    isMultiPage: boolean
    // The first section ("Start here") holds the overview and any top-level pages.
    sections: DocsSection[]
    // Every page in reading order.
    pages: DocsPage[]
}

const START_SLUG = ''
const START_TITLE = 'Start here'

const files = import.meta.glob('../content/docs/**/*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
}) as Record<string, string>

const ACRONYMS: Record<string, string> = {
    api: 'API',
    cli: 'CLI',
    css: 'CSS',
    faq: 'FAQ',
    html: 'HTML',
    js: 'JS',
    json: 'JSON',
    php: 'PHP',
    rest: 'REST',
    ui: 'UI',
    url: 'URL',
    wp: 'WP',
}

const stripOrder = (name: string) => name.replace(/\.md$/, '').replace(/^\d+[-_]/, '')

// "validation-api" → "Validation API": sentence case, with known acronyms kept upper case.
export function humanize(slug: string) {
    return slug
        .split('-')
        .filter(Boolean)
        .map((word, i) => ACRONYMS[word] ?? (i === 0 ? word[0].toUpperCase() + word.slice(1) : word))
        .join(' ')
}

interface ParsedFile {
    file: string
    data: Record<string, string>
    body: string
}

function toPage(parsed: ParsedFile, path: string, projectSlug: string, sectionSlug: string, fallbackTitle?: string): DocsPage {
    const title = parsed.data.title || fallbackTitle
    if (!title) {
        throw new Error(`[docs] ${parsed.file}: front matter needs a "title:"`)
    }
    const html = renderMarkdown(parsed.body)
    return {
        path,
        title,
        navTitle: parsed.data.navTitle || title,
        description: parsed.data.description || undefined,
        html,
        text: html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '),
        showToc: readBoolean(parsed.data.toc) ?? false,
        showBreadcrumb: readBoolean(parsed.data.breadcrumb) ?? true,
        projectSlug,
        sectionSlug,
    }
}

const knownSlugs = new Set((catalogue as { slug: string }[]).map((entry) => entry.slug))

function groupFiles() {
    // project slug → relative parts + parsed file
    const byProject = new Map<string, { parts: string[]; parsed: ParsedFile }[]>()

    for (const [key, raw] of Object.entries(files)) {
        const [folder, ...parts] = key.replace('../content/docs/', '').split('/')
        const file = key.replace('../content/', '')
        const slug = stripOrder(folder)
        if (!knownSlugs.has(slug)) {
            // Production builds strip draft projects from the catalogue, so their docs are skipped.
            if (import.meta.env.PROD) continue
            throw new Error(`[docs] ${file}: no project with slug "${slug}" in src/data/projects.json`)
        }
        if (parts.length === 0 || parts.length > 2) {
            throw new Error(`[docs] ${file}: docs go at most one folder deep inside a project`)
        }
        const { data, body } = parseFrontMatter(raw)
        const list = byProject.get(slug) ?? []
        list.push({ parts, parsed: { file, data, body } })
        byProject.set(slug, list)
    }

    return byProject
}

function buildProjects(): DocsProject[] {
    const byProject = groupFiles()

    // Drafts are filtered out of `projects` in production, so their docs are skipped too.
    return projects.map((project): DocsProject => {
        const { slug, title } = project
        const base = `/docs/${slug}`
        const entries = byProject.get(slug) ?? []
        const byName = (a: { parts: string[] }, b: { parts: string[] }) =>
            a.parts.join('/').localeCompare(b.parts.join('/'))

        const index = entries.find((e) => e.parts.length === 1 && e.parts[0] === 'index.md')
        const overview = toPage(
            index?.parsed ?? { file: `docs/${slug}/index.md`, data: {}, body: '' },
            base,
            slug,
            START_SLUG,
            title,
        )
        // The overview always carries the catalogue title.
        overview.title = title
        overview.navTitle = index?.parsed.data.navTitle || 'Overview'
        overview.description ??= project.description
        overview.text = [project.description, overview.text].join(' ')

        const start: DocsSection = {
            slug: START_SLUG,
            title: START_TITLE,
            pages: [
                overview,
                ...entries
                    .filter((e) => e.parts.length === 1 && e !== index)
                    .sort(byName)
                    .map((e) => toPage(e.parsed, `${base}/${stripOrder(e.parts[0])}`, slug, START_SLUG)),
            ],
        }

        const sectionFolders = [...new Set(entries.filter((e) => e.parts.length === 2).map((e) => e.parts[0]))].sort()
        const sections = sectionFolders.map((sectionFolder): DocsSection => {
            const sectionSlug = stripOrder(sectionFolder)
            const sectionBase = `${base}/${sectionSlug}`
            const inSection = entries.filter((e) => e.parts.length === 2 && e.parts[0] === sectionFolder)
            const sectionIndex = inSection.find((e) => e.parts[1] === 'index.md')
            const sectionTitle = sectionIndex?.parsed.data.title || humanize(sectionSlug)

            const pages = inSection
                .filter((e) => e !== sectionIndex)
                .sort(byName)
                .map((e) => toPage(e.parsed, `${sectionBase}/${stripOrder(e.parts[1])}`, slug, sectionSlug))

            // A section index with content becomes the section's landing page.
            if (sectionIndex && sectionIndex.parsed.body.trim()) {
                const landing = toPage(sectionIndex.parsed, sectionBase, slug, sectionSlug, sectionTitle)
                landing.navTitle = sectionIndex.parsed.data.navTitle || 'Introduction'
                pages.unshift(landing)
            }

            return { slug: sectionSlug, title: sectionTitle, pages }
        })

        const allSections = [start, ...sections.filter((s) => s.pages.length > 0)]
        const pages = allSections.flatMap((s) => s.pages)
        return {
            slug,
            title,
            project,
            overview,
            hasOverviewContent: Boolean(index?.parsed.body.trim()),
            isMultiPage: pages.length > 1,
            sections: allSections,
            pages,
        }
    })
}

export const docsProjects: DocsProject[] = buildProjects()

export function getProject(slug: string | undefined) {
    return docsProjects.find((project) => project.slug === slug)
}

export function findDocsPage(path: string): { project: DocsProject; page: DocsPage; index: number } | undefined {
    const match = path.match(/^\/docs\/([^/]+)/)
    const project = getProject(match?.[1])
    if (!project) return undefined
    const index = project.pages.findIndex((page) => page.path === path)
    return index === -1 ? undefined : { project, page: project.pages[index], index }
}

export function sectionTitle(project: DocsProject, sectionSlug: string) {
    return project.sections.find((section) => section.slug === sectionSlug)?.title ?? ''
}
