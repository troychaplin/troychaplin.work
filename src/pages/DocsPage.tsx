/*
  Template for every project page. The overview at /docs/<slug> always opens
  with a summary from the catalogue (status, version, links), followed by the
  project's index.md if it has one. Other pages render their markdown.
  The breadcrumb, sidebar and prev/next links come from DocsShell.
*/
import { Article, Badge, HeroHeader } from '@troychaplin/parlour-ui'
import { use } from 'react'
import { useLocation } from 'react-router'
import { statusColors, statusLabels } from '../data/projects'
import { findDocsPage, sectionTitle } from '../lib/docs'
import { projectLinks } from '../lib/projectLinks'
import { renderDocsHtml } from '../lib/renderDocs'
import { normalizePath } from '../site'
import { NotFound } from './NotFound'
import '../styles/project.scss'

export function DocsPage() {
    const { pathname } = useLocation()
    const found = findDocsPage(normalizePath(pathname))
    const html = found?.page.load ? use(found.page.load()) : undefined
    const content = html ? renderDocsHtml(html) : null

    if (!found) return <NotFound />
    const { project: docs, page } = found
    const { project } = docs
    const isOverview = page === docs.overview

    return (
        <>
            <HeroHeader
                prefix={isOverview ? project.type : sectionTitle(docs, page.sectionSlug) || docs.title}
                title={page.title}
            />

            {isOverview && (
                <>
                    <p>{project.description}</p>
                    <p className="project-summary">
                        <Badge status={statusColors[project.status]}>
                            {statusLabels[project.status]}
                        </Badge>
                        {project.version && <span>Version {project.version}</span>}
                        {projectLinks(project).map((link) => (
                            <a key={link.href} href={link.href}>
                                {link.label} <span aria-hidden="true">↗</span>
                            </a>
                        ))}
                    </p>
                    {!docs.hasOverviewContent && <p>Docs for this project are coming soon.</p>}
                </>
            )}

            {(!isOverview || docs.hasOverviewContent) && (
                // Content comes from our own repo markdown files, so rendering the HTML is safe.
                // Code fences become Parlour CodeBlocks (see renderDocs). Internal links go
                // through LinkProvider's navigate, set in main.tsx.
                <Article>{content}</Article>
            )}
        </>
    )
}
