import { HeroHeader } from '@troychaplin/parlour-ui'
import { Link } from 'react-router'
import { experience, profile, skills } from '../../data/resume'
import { projects } from '../../data/projects'

export function Summary() {
    const plugins = projects.filter((item) => item.section === 'wordpress' && item.status === 'released')
    const experiments = projects.filter((item) => item.status !== 'released')
    const current = experience[0]

    return (
        <>
            <HeroHeader prefix="01 · Resume" title={profile.name} titleAccent={profile.role}>
                <ul className="parlour-hero-header__stats">
                    {profile.focus.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
            </HeroHeader>
            <p>{profile.summary}</p>

            <h2 id="at-a-glance">At a glance</h2>
            <ul>
                {current && (
                    <li>
                        Currently: {current.title}, {current.company}
                    </li>
                )}
                <li>
                    {plugins.length} plugins released on WordPress.org, {experiments.length} open source
                    experiments
                </li>
                <li>Author of Parlour UI, a token-first component library for React and WordPress</li>
            </ul>

            <h2 id="core-skills">Core skills</h2>
            <ul>
                {skills.map((group) => (
                    <li key={group.id}>
                        <strong>{group.title}:</strong> {group.items.slice(0, 3).join(', ')}
                    </li>
                ))}
            </ul>
            <p>
                <Link to="/resume/skills">Full skills list →</Link>
            </p>

            <h2 id="read-on">Read on</h2>
            <ul>
                <li>
                    <Link to="/resume/experience">Experience</Link>: roles and highlights
                </li>
                <li>
                    <Link to="/resume/open-source">Open source</Link>: plugins, packages and community work
                </li>
                <li>
                    <Link to="/wordpress">WordPress</Link>, <Link to="/react">React &amp; Next.js</Link> and{' '}
                    <Link to="/labs">Labs</Link>: the projects themselves
                </li>
            </ul>
        </>
    )
}
