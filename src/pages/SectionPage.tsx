/*
  Overview of one project section (WordPress, React & Next.js, Labs): every
  project in it as a card, grouped by status.
*/
import { GridGroup, HeroHeader, ProjectCard, SectionHeader } from '@troychaplin/parlour-ui'
import {
    cardProps,
    projectsIn,
    statusLabels,
    type ProjectStatus,
    type SectionInfo,
} from '../data/projects'

const ORDER: ProjectStatus[] = ['released', 'beta', 'experimental']

const groupTitles: Record<ProjectStatus, string> = {
    released: 'Shipped and maintained.',
    beta: 'Usable, still changing.',
    experimental: 'In progress.',
}

export function SectionPage({ section }: { section: SectionInfo }) {
    const all = projectsIn(section.id)

    return (
        <>
            <HeroHeader prefix={section.prefix} title={section.title} titleAccent={section.titleAccent} />
            <p>{section.intro}</p>

            {ORDER.map((status) => {
                const items = all.filter((project) => project.status === status)
                if (items.length === 0) return null
                return (
                    <section key={status}>
                        <SectionHeader
                            id={status}
                            data-toc-label={statusLabels[status]}
                            prefix={`${statusLabels[status]} · ${items.length}`}
                            title={groupTitles[status]}
                        />
                        <GridGroup columns={2} gap="medium">
                            {items.map((project) => (
                                <ProjectCard key={project.slug} {...cardProps(project)} />
                            ))}
                        </GridGroup>
                    </section>
                )
            })}

            {all.length === 0 && <p>Nothing listed here yet.</p>}
        </>
    )
}
