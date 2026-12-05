import { HeroHeader } from '@troychaplin/parlour-ui'
import { Link } from 'react-router'

export function NotFound() {
    return (
        <>
            <HeroHeader prefix="404" title="Page not" titleAccent="found." />
            <p>
                That page doesn’t exist. Try the search in the sidebar, or go{' '}
                <Link to="/">back to the overview</Link>.
            </p>
        </>
    )
}
