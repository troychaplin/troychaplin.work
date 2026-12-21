/*
  Routes come from the site map in src/site.tsx, plus project docs from
  src/content/docs; every page renders inside the documentation layout.
*/
import { Suspense } from 'react'
import { SiteLinkProvider } from './blocks/RouterLink'
import { Route, Routes } from 'react-router'
import { DocsShell } from './blocks/DocsShell/DocsShell'
import { DocsPage } from './pages/DocsPage'
import { NotFound } from './pages/NotFound'
import { Search } from './pages/Search'
import { allPages } from './site'

function App() {
    return (
        <SiteLinkProvider>
            <Suspense fallback={<main>Loading documentation…</main>}>
                <DocsShell>
                    <Routes>
                        {allPages.map((page) => (
                            <Route key={page.path} path={page.path} element={page.element} />
                        ))}
                        <Route path="/docs/*" element={<DocsPage />} />
                        <Route path="/search" element={<Search />} />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </DocsShell>
            </Suspense>
        </SiteLinkProvider>
    )
}

export default App
