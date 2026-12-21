import { renderToReadableStream, renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App'
import { docsProjects } from './lib/docs'
import { metadata } from './metadata'
import { allPages, normalizePath } from './site'

const paths = [...allPages, ...docsProjects.flatMap((project) => project.pages), { path: '/search' }]
const seen = new Set<string>(['/404'])
export const routes = paths.map((entry) => {
    const path = normalizePath(entry.path)
    if (!/^\/(?:[a-z0-9_-]+(?:\/[a-z0-9_-]+)*)?$/.test(path) || seen.has(path)) {
        throw new Error(`Invalid or duplicate route: ${path}`)
    }
    seen.add(path)
    return metadata(path)
})

export async function render(path: string) {
    const { title, description, canonical } = metadata(path)
    const head = renderToStaticMarkup(
        <>
            <title>{title}</title>
            <meta name="description" content={description} />
            {canonical && <link rel="canonical" href={canonical} />}
        </>,
    )
    const errors: unknown[] = []
    const stream = await renderToReadableStream(
        <StaticRouter location={path}>
            <App />
        </StaticRouter>,
        {
            onError: (error) => {
                errors.push(error)
            },
        },
    )
    await stream.allReady
    if (errors.length) throw new AggregateError(errors, `Failed to render ${path}`)
    return { head, html: await new Response(stream).text() }
}
