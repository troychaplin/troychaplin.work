/*
  Template for every project page. The overview at /docs/<slug> always opens
  with a summary from the catalogue (status, version, links), followed by the
  project's index.md if it has one. Other pages render their markdown.
  The breadcrumb, sidebar and prev/next links come from DocsShell.
*/
import { Article, HeroHeader } from '@troychaplin/parlour-ui'
import type { MouseEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { statusLabels } from '../data/projects'
import { findDocsPage, sectionTitle } from '../lib/docs'
import { projectLinks } from '../lib/projectLinks'
import { normalizePath } from '../site'
import { NotFound } from './NotFound'
import '../styles/project.scss'

export function DocsPage() {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const found = findDocsPage(normalizePath(pathname))

    if (!found) return <NotFound />
    const { project: docs, page } = found
    const { project } = docs
    const isOverview = page === docs.overview

    // Markdown links are plain anchors; keep internal ones inside the app.
    const onClick = (event: MouseEvent<HTMLDivElement>) => {
        const anchor = (event.target as HTMLElement).closest('a')
        const href = anchor?.getAttribute('href')
        if (
            !anchor ||
            !href?.startsWith('/') ||
            href.startsWith('//') ||
            anchor.target ||
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return
        }
        event.preventDefault()
        navigate(href)
    }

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
                        <span className={`project-status project-status--${project.status}`}>
                            {statusLabels[project.status]}
                        </span>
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
                // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- delegates clicks on the links inside, which are already keyboard accessible
                <div onClick={onClick}>
                    <Article content={page.html} />
                </div>
            )}
        </>
    )
}
