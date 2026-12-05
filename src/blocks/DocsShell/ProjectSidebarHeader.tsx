/*
  Top of the sidebar inside a multi-page project's docs: a way back to its
  section, the project's name, status and version, and its external links.
*/
import { Link } from 'react-router'
import { projectPath, statusLabels } from '../../data/projects'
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
                <span className={`project-status project-status--${project.status}`}>
                    {statusLabels[project.status]}
                </span>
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
