/*
  Adapter so Parlour components that render links (via LinkProvider) use
  react-router's client-side navigation. External and hash links stay plain anchors.
  SiteLinkProvider also hands Parlour react-router's navigate, which Article uses
  for the links inside rendered markdown.
*/
import { LinkProvider } from '@troychaplin/parlour-ui'
import type { ComponentProps, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'

export function RouterLink({ href = '', ...rest }: ComponentProps<'a'>) {
    const isInternal = href.startsWith('/') && !href.startsWith('//')
    if (!isInternal) return <a href={href} {...rest} />
    return <Link to={href} {...rest} />
}

export function SiteLinkProvider({ children }: { children: ReactNode }) {
    const navigate = useNavigate()

    return (
        <LinkProvider component={RouterLink} navigate={navigate}>
            {children}
        </LinkProvider>
    )
}
