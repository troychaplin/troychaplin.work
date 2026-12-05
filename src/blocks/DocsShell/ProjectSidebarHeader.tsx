/*
  Top of the sidebar inside a multi-page project's docs: a way back to its
  section, the project's name, status and version, and its external links.
*/
import { Badge } from '@troychaplin/parlour-ui'
import { Link } from 'react-router'
import { projectPath, statusColors, statusLabels } from '../../data/projects'
import type { SidebarProject } from '../../site'
import { projectLinks } from '../../lib/projectLinks'
import '../../styles/project.scss'

export function ProjectSidebarHeader({ project: { project, section, sectionPath } }: { project: SidebarProject }) {
    const links = projectLinks(project)

    return (
        <div className="project-sidebar-header">
            <Link className="project-sidebar-header__back" to={sectionPath}>
                <span aria-hidden="true">←</span> {section.title}
            </Link>
            <p className="project-sidebar-header__type">{project.type}</p>
            <p className="project-sidebar-header__title">
                <Link to={projectPath(project)}>{project.title}</Link>
            </p>
            <p className="project-sidebar-header__meta">
                <Badge status={statusColors[project.status]}>
                    {statusLabels[project.status]}
                </Badge>
                {project.version && <span>v{project.version}</span>}
                {links.map((link) => (
                    <a key={link.href} href={link.href}>
                        {link.label} <span aria-hidden="true">↗</span>
                    </a>
                ))}
            </p>
        </div>
    )
}
