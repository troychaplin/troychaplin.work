import type { Project } from '../data/projects'

function labelFor(href: string) {
    try {
        const host = new URL(href).hostname
        if (host.endsWith('wordpress.org')) return 'WordPress.org'
        if (host.endsWith('github.com')) return 'GitHub'
        if (host.endsWith('github.io')) return 'Docs site'
        if (host.endsWith('npmjs.com')) return 'npm'
    } catch {
        // Not an absolute URL; fall through.
    }
    return 'Website'
}

// The project's external links (home first, then the repo), without duplicates.
export function projectLinks(project: Project): { href: string; label: string }[] {
    const hrefs = [project.href, project.repo].filter((href): href is string => Boolean(href))
    return [...new Set(hrefs)].map((href) => ({ href, label: labelFor(href) }))
}
