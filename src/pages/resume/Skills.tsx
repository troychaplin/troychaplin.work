import { HeroHeader } from '@troychaplin/parlour-ui'
import { skills } from '../../data/resume'

export function Skills() {
    return (
        <>
            <HeroHeader prefix="01 · Resume" title="Skills" titleAccent="and practices." />
            <p>The languages, platforms and habits I reach for day to day.</p>

            {skills.map((group) => (
                <section key={group.id} aria-labelledby={group.id}>
                    <h2 id={group.id}>{group.title}</h2>
                    <ul>
                        {group.items.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </section>
            ))}
        </>
    )
}
