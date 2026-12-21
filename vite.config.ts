import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { docsPlugin } from './scripts/docs-plugin.ts'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Google Analytics 4. Not a secret: it ends up in the page source.
const GA_MEASUREMENT_ID = 'G-E0FCWJZTDM'

// Adds the gtag.js snippet to index.html in production builds only, so local
// `pnpm dev` visits never reach the analytics.
function googleAnalytics(id: string): Plugin {
  return {
    name: 'google-analytics',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'script',
        attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${id}` },
        injectTo: 'head-prepend',
      },
      {
        tag: 'script',
        children: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${id}');`,
        injectTo: 'head-prepend',
      },
    ],
  }
}

// Drops `"draft": true` entries from the project catalogue in production builds,
// so placeholder projects never reach the bundle. `pnpm dev` keeps them.
function stripDraftProjects(): Plugin {
  return {
    name: 'strip-draft-projects',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/data/projects.json')) return
      const projects = JSON.parse(code) as { draft?: boolean }[]
      return { code: JSON.stringify(projects.filter((project) => !project.draft)), map: null }
    },
  }
}

// Mirror a directory-index host. Unknown documents must retain the HTTP 404 status.
function staticPreview(): Plugin {
  return {
    name: 'static-preview',
    configurePreviewServer(server) {
      const dir = server.config.build.outDir
      const routes: { path: string }[] = JSON.parse(readFileSync(join(dir, 'routes.json'), 'utf8'))
      const paths = new Set(routes.map(route => route.path))
      const missing = readFileSync(join(dir, '404.html'))
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? '/').split('?')[0]
        const path = pathname.replace(/\/+$/, '') || '/'
        if (paths.has(path)) {
          req.url = path === '/' ? '/index.html' : path + '/index.html'
        } else if (!path.includes('.') || (req.headers.accept?.includes('text/html') && !pathname.endsWith('/index.html'))) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
          res.end(missing)
          return
        }
        next()
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  appType: mode === 'static' ? 'mpa' : 'spa',
  plugins: [docsPlugin(), stripDraftProjects(), react(), googleAnalytics(GA_MEASUREMENT_ID), mode === 'static' && staticPreview()],
}))
