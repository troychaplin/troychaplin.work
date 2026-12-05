/*
  The project catalogue. projects.json lists every project in sidebar order;
  `section` picks the sidebar chapter and `status` is shown as a badge. A
  project's docs, if any, live in src/content/docs/<slug>/.

  Entries with `"draft": true` show up in `pnpm dev` but are left out of
  production builds, so placeholders never ship.
*/
import type { BrandIconName, ProjectCardProps } from '@troychaplin/parlour-ui'
import catalogue from './projects.json'

export type SectionId = 'wordpress' | 'react' | 'labs'
export type ProjectStatus = 'released' | 'beta' | 'experimental'

export interface Project {
    slug: string
    title: string
    section: SectionId
    status: ProjectStatus
    type: string
    icon: BrandIconName
    version?: string
    description: string
    // The project's public home: WordPress.org listing, live site or docs.
    href?: string
    repo?: string
    // Eligible for the homepage cards.
    featured?: boolean
    draft?: boolean
}

// JSON values type as plain strings; the cast narrows the unions.
export const projects = (catalogue as Project[]).filter((project) => !(import.meta.env.PROD && project.draft))

export interface SectionInfo {
    id: SectionId
    slug: string
    title: string
    prefix: string
    titleAccent: string
    intro: string
    keywords: string[]
}

export const sections: SectionInfo[] = [
    {
        id: 'wordpress',
        slug: 'wordpress',
        title: 'WordPress',
        prefix: 'WordPress · Plugins',
        titleAccent: 'for the block editor.',
        intro:
            'Plugins released on WordPress.org and experiments on GitHub. Most of them extend the block editor: accessibility checks and validation, navigation patterns, content tools and small quality-of-life fixes for site builders.',
        keywords: ['wordpress', 'plugin', 'gutenberg', 'block', 'php'],
    },
    {
        id: 'react',
        slug: 'react',
        title: 'React & Next.js',
        prefix: 'React · Next.js',
        titleAccent: 'components and apps.',
        intro:
            'Component libraries, interactive stories and apps built with React and Next.js, including Parlour UI, the library this site is built with.',
        keywords: ['react', 'nextjs', 'next.js', 'typescript', 'components'],
    },
    {
        id: 'labs',
        slug: 'labs',
        title: 'Labs',
        prefix: 'Labs · Tooling',
        titleAccent: 'addons, starters and experiments.',
        intro:
            'Storybook addons, starter projects and build tooling. Smaller experiments that make the rest of the work faster.',
        keywords: ['storybook', 'addon', 'starter', 'tooling', 'cli', 'experiment'],
    },
]

export const statusLabels: Record<ProjectStatus, string> = {
    released: 'Released',
    beta: 'Beta',
    experimental: 'Experimental',
}

// Badge status dot for each project status
export const statusColors: Record<ProjectStatus, 'success' | 'info' | 'warning'> = {
    released: 'success',
    beta: 'info',
    experimental: 'warning',
}

export const getSection = (id: SectionId) => sections.find((section) => section.id === id)!

export const projectsIn = (id: SectionId) => projects.filter((project) => project.section === id)

export const projectPath = (project: Project) => `/docs/${project.slug}`

export function versionLabel(project: Project) {
    if (!project.version) return statusLabels[project.status].toLowerCase()
    return project.status === 'released' ? `version ${project.version}` : `${project.status} ${project.version}`
}

export function cardProps(project: Project): ProjectCardProps {
    return {
        title: project.title,
        href: projectPath(project),
        type: project.type,
        icon: project.icon,
        version: versionLabel(project),
        description: project.description,
        footer: 'read more',
    }
}
