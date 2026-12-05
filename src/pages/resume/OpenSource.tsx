import { HeroHeader } from '@troychaplin/parlour-ui'
import { Link } from 'react-router'
import { links } from '../../data/resume'
import { projectPath, projects } from '../../data/projects'

export function OpenSource() {
    const plugins = projects.filter((item) => item.section === 'wordpress' && item.status === 'released')
    const packages = projects.filter((item) => item.icon === 'typescript' || item.icon === 'storybook')

    return (
        <>
            <HeroHeader prefix="01 · Resume" title="Open source" titleAccent="in the open." />
            <p>
                Most of my work is public. These are the places it lives, with the highlights from each.
            </p>

            <h2 id="wordpress-org">WordPress.org</h2>
            <p>
                {plugins.length} plugins released and maintained on{' '}
                <a href={links.wordpress}>my WordPress.org profile</a>.
            </p>
            <ul>
                {plugins.map((plugin) => (
                    <li key={plugin.slug}>
                        <Link to={projectPath(plugin)}>{plugin.title}</Link> <small>(v{plugin.version})</small>
                    </li>
                ))}
            </ul>

            <h2 id="packages">Packages</h2>
            <ul>
                {packages.map((pkg) => (
                    <li key={pkg.slug}>
                        <Link to={projectPath(pkg)}>{pkg.title}</Link>: {pkg.description}
                    </li>
                ))}
            </ul>

            <h2 id="github">GitHub</h2>
            <p>
                Experiments, issues and contributions to other projects are on{' '}
                <a href={links.github}>GitHub</a>.
            </p>
        </>
    )
}
