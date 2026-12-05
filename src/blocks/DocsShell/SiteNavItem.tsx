/*
  Sidebar link in place of DocsNav.Item. Same markup and classes, but there is
  no read tracking: the current page shows a filled accent circle and every other
  page the dashed circle. It keeps the `href` and `status` props so
  DocsNav.Chapter still opens the chapter holding the current page.
*/
import { Link } from 'react-router'
import '../../styles/nav.scss'

export interface SiteNavItemProps {
    href: string
    status: 'current' | 'unread'
    children: React.ReactNode
}

export function SiteNavItem({ href, status, children }: SiteNavItemProps) {
    const isCurrent = status === 'current'

    return (
        <li>
            <Link
                to={href}
                className={`parlour-docs-nav__item parlour-docs-nav__item--${status}`}
                aria-current={isCurrent ? 'page' : undefined}
            >
                <svg className="parlour-docs-nav__icon" viewBox="0 0 16 16" aria-hidden="true">
                    {isCurrent ? (
                        <circle className="parlour-docs-nav__icon-fill" cx="8" cy="8" r="7" />
                    ) : (
                        <circle className="parlour-docs-nav__icon-dashed" cx="8" cy="8" r="6.5" />
                    )}
                </svg>
                <span>{children}</span>
            </Link>
        </li>
    )
}
