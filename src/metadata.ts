import { normalizePath, resolveRoute } from './site'

export function metadata(pathname: string, route = resolveRoute(pathname)) {
    const path = normalizePath(pathname)
    const title = path === '/' ? 'Troy Chaplin' : route.title + ' · Troy Chaplin'
    const description = route.description || route.title
    const canonical =
        route.activePath || path === '/search' ? new URL(path, 'https://troychaplin.work').href : null
    return { path, title, description, canonical, headings: route.headings ?? [] }
}
