/*
  The landing page, the former homepage reworked for the docs column: hero and
  code sample stacked, then a random pick of featured releases and experiments.
*/
import { CodeBlock, GridGroup, HeroHeader, ProjectCard, SectionHeader } from '@troychaplin/parlour-ui'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { cardProps, projects } from '../data/projects'

const featured = projects.filter((project) => project.featured)
const releases = featured.filter((project) => project.status === 'released')
const experiments = featured.filter((project) => project.status !== 'released')

// Fisher–Yates shuffle on a copy, then take the first `count` items.
function pickRandom<T>(items: T[], count: number): T[] {
    // Static HTML and its first browser render must pick the same projects.
    if (import.meta.env.MODE === 'static') return items.slice(0, count)
    const copy = [...items]
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy.slice(0, count)
}

const CodeDataReact = `const troy = {
    role: 'WordPress & front-end developer',
    stack: ['PHP', 'React', 'TypeScript', 'Storybook'],
    focus: ['block editor', 'accessibility', 'design systems'],
};

export const build = (idea: Idea): Release => {
    const block = registerBlock(idea, { accessible: true });
    const tokens = defineTokensOnce(block.design);

    return ship(block, {
        tokens,
        to: ['wordpress.org', 'npm', 'github'],
        license: 'GPL-2.0-or-later',
    });
};`

export function Overview() {
    // Memoized so the selection stays stable across re-renders and only changes on mount.
    const randomProjects = useMemo(() => pickRandom(releases, 4), [])
    const randomExperiments = useMemo(() => pickRandom(experiments, 2), [])

    return (
        <>
            <HeroHeader
                prefix="Building for the open web."
                title="Plugins, projects"
                titleAccent="& open source contributions"
            >
                <ul className="parlour-hero-header__stats">
                    <li>7 released plugins</li>
                    <li>5 experimental projects</li>
                    <li>3 active contributions</li>
                </ul>
            </HeroHeader>

            <p>
                I’m Troy, a WordPress and front-end developer. This site is laid out like a set of docs: start
                with the <Link to="/resume">resume</Link>, then browse <Link to="/wordpress">WordPress</Link>{' '}
                plugins, <Link to="/react">React &amp; Next.js</Link> projects and the{' '}
                <Link to="/labs">Labs</Link>, or use the search in the sidebar.
            </p>

            <CodeBlock code={CodeDataReact} color="medium" borderRadius="sm" />

            <SectionHeader
                headingId="releases"
                prefix="Releases · Open source"
                title="Things I ship."
            />
            <GridGroup columns={2} gap="medium">
                {randomProjects.map((project) => (
                    <ProjectCard key={project.slug} {...cardProps(project)} />
                ))}
            </GridGroup>

            <SectionHeader
                headingId="experiments"
                prefix="Experiments · Open source"
                title="Things I experiment with."
            />
            <GridGroup columns={2} gap="medium">
                {randomExperiments.map((experiment) => (
                    <ProjectCard key={experiment.slug} {...cardProps(experiment)} />
                ))}
            </GridGroup>

            <p>
                <Link to="/wordpress">All WordPress plugins →</Link>
            </p>
        </>
    )
}
