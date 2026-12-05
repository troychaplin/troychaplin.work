import { HeroHeader } from '@troychaplin/parlour-ui'
import { Link } from 'react-router'
import { links, profile } from '../data/resume'

const channels = [
    { id: 'linkedin', label: 'LinkedIn', href: links.linkedin, note: 'Best for work and hiring conversations.' },
    { id: 'github', label: 'GitHub', href: links.github, note: 'Code, issues and pull requests.' },
    { id: 'wordpress', label: 'WordPress.org', href: links.wordpress, note: 'Plugins and support forums.' },
    { id: 'bluesky', label: 'Bluesky', href: links.bluesky, note: 'Day-to-day posts.' },
    { id: 'x', label: 'X', href: links.x, note: 'Occasionally.' },
]

export function About() {
    return (
        <>
            <HeroHeader prefix="00 · Start here" title="About" titleAccent="me." />
            <p>{profile.summary}</p>

            <h2 id="how-i-work">How I work</h2>
            <p>
                Most of what I build starts as a problem I hit on a real project. If it’s useful to me it’s
                probably useful to someone else, so it gets cleaned up, documented and released under an open
                licence.
            </p>
            <ul>
                <li>Accessible by default, not as a final pass.</li>
                <li>Define design once as tokens, then generate everything else from them.</li>
                <li>Ship small, release often, keep the changelog honest.</li>
            </ul>

            <h2 id="this-site">About this site</h2>
            <p>
                This site is built with React, Vite and <a href="https://troychaplin.github.io/parlour-ui/">Parlour UI</a>,
                my own component library, using its documentation layout. Each plugin and project has its own
                page, and the bigger ones have full docs.
            </p>

            <h2 id="contact">Get in touch</h2>
            <p>The quickest way to reach me is one of these.</p>
            <ul>
                {channels.map((channel) => (
                    <li key={channel.id}>
                        <a href={channel.href}>{channel.label}</a> — {channel.note}
                    </li>
                ))}
            </ul>
            <p>
                Next: the <Link to="/resume">resume summary</Link>.
            </p>
        </>
    )
}
