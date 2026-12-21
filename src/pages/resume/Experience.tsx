import { HeroHeader } from '@troychaplin/parlour-ui'
import { experience } from '../../data/resume'

// Turns "Role, Company" into a stable heading id.
const slugify = (value: string) =>
    value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

export function Experience() {
    return (
        <>
            <HeroHeader prefix="01 · Resume" title="Experience" titleAccent="newest first." />

            {experience.map((role, i) => {
                const id = `${slugify(`${role.title}-${role.company}`) || 'role'}-${i + 1}`
                return (
                    <section key={id} aria-labelledby={`${id} ${id}-dates`}>
                        <h2 id={id}>
                            {role.title}, {role.company}
                        </h2>
                        <p>
                            <em id={`${id}-dates`}>
                                {role.start} – {role.end}
                            </em>
                        </p>
                        <p>{role.summary}</p>
                        <ul>
                            {role.highlights.map((highlight) => (
                                <li key={highlight}>{highlight}</li>
                            ))}
                        </ul>
                        <p>
                            <small>{role.stack.join(' · ')}</small>
                        </p>
                    </section>
                )
            })}
        </>
    )
}
