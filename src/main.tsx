import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.tsx'
import { SiteLinkProvider } from './blocks/RouterLink'
import '@troychaplin/parlour-ui/styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SiteLinkProvider>
        <App />
      </SiteLinkProvider>
    </BrowserRouter>
  </StrictMode>,
)
