# troychaplin.work

Personal site. Vite + React + TypeScript, deployed as a static SPA to
[Spacefast](https://spacefast.com) at <https://troychaplin.work>.

## Setup

Requirements:

- **Node.js 22** (CI uses 22)
- **pnpm 12**: the exact version is pinned in `package.json` →
  `packageManager`, matching the `parlour-ui` component library. Running
  `corepack enable` once makes `pnpm` use it. pnpm settings live in
  `pnpm-workspace.yaml`.

```bash
git clone https://github.com/troychaplin/troychaplin.work.git
```

```bash
cd troychaplin.work && pnpm install
```

```bash
pnpm dev
```

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server with HMR |
| `pnpm build` | Type-check, then production build to `dist/` |
| `pnpm preview` | Serve the production SPA locally |
| `pnpm build:static` | Generate HTML, metadata, a route manifest and a 404 document in `dist-static/` |
| `pnpm preview:static` | Serve the generated pages and 404 document locally |
| `pnpm test:rendering` | Build both modes, check entry size and run the browser tests |
| `pnpm lint` | oxlint |
| `pnpm run deploy` | Manual build + publish to Spacefast (escape hatch, see below) |

This project uses **pnpm only**. Don't run `npm install`: it creates a
`package-lock.json` that drifts out of sync with `pnpm-lock.yaml`. When you
change dependencies, commit `package.json` and `pnpm-lock.yaml` together. CI
installs with `--frozen-lockfile` and fails if they disagree.

## Publishing

Pushes to `main` deploy nothing. Production only updates when a `v*` tag is
pushed. That triggers [the Release workflow](.github/workflows/release.yml),
which lints, builds, and publishes `dist/` to the Spacefast space
`curious-wind`, served at `troychaplin.work`.

To release, from an up-to-date `main` with a clean working tree:

```bash
pnpm version patch
```

```bash
git push --follow-tags
```

`pnpm version` bumps `package.json`, commits, and tags (for example `v0.0.5`).
Use `minor` or `major` in place of `patch` as needed. Then open **Actions →
Release** on GitHub: the run summary shows the live URL and the Spacefast
version, and a GitHub Release is created for the tag.

- Roll back: `sf rollback <version> --space curious-wind`
- Manual publish without CI: `pnpm run deploy` (needs `sf login`). Use
  `pnpm run deploy`, not `pnpm deploy`, because `deploy` is also a built-in pnpm
  command and the built-in wins.

More detail:

- [docs/deployment.md](docs/deployment.md): how the pipeline works, the one-time
  Spacefast/GitHub/DNS setup, and why it's built this way
- [docs/releasing.md](docs/releasing.md): releasing, rolling back, re-running,
  rotating the API key, and troubleshooting

### Analytics

Google Analytics 4 (`G-E0FCWJZTDM`) is added to `index.html` by a small plugin in
`vite.config.ts`, during `pnpm build` only. `pnpm dev` never loads it, so local
work doesn't show up in the stats. `pnpm preview` serves the production build,
so it does load it. To change or remove the tag, edit `GA_MEASUREMENT_ID` or the
`googleAnalytics()` plugin in `vite.config.ts`.

Route changes happen in the browser without a full page load. GA4 still counts
each one as a page view through the stream's **Enhanced measurement → Page
changes based on browser history events** setting, which is on. Turning it off
would mean only the first page of each visit is recorded.

## Styling

All styling comes from [Parlour](https://www.npmjs.com/package/@troychaplin/parlour-ui)
(`@troychaplin/parlour-ui`). The app has no global styles of its own: no tokens,
reset, fonts, or theme toggle.

`src/main.tsx` imports Parlour's full stylesheet once:

```tsx
import '@troychaplin/parlour-ui/styles.css'
```

That one file contains the design tokens (`--parlour--*`), base element styles,
layout classes, every component's CSS, and the `@font-face` rules. The font
files ship inside the package, and Vite bundles them from the stylesheet.

Parlour has no dark mode, so the site always renders in its light palette
whatever the OS setting.

### Prototyping components

New components can be prototyped here before they move into Parlour. Give each
one a folder with a `.scss` file next to it, imported for its side effect:

```tsx
// src/components/Testimonial/Testimonial.tsx
import './Testimonial.scss'

export function Testimonial() {
  return <figure className="parlour-testimonial">…</figure>
}
```

Use the public CSS custom properties from Parlour, such as
`var(--parlour--spacing-medium)`. The site does not inject private Sass files.

Name classes the way Parlour does (`parlour-<component>`, BEM modifiers) so a
finished prototype moves into Parlour unchanged. Check the name isn't already a
Parlour component first. Once it ships in a Parlour release, bump
`@troychaplin/parlour-ui`, switch the import to the package, and delete the
local copy. `@troychaplin/*` packages are exempt from pnpm's one-day minimum
release age (see `pnpm-workspace.yaml`), so a fresh release installs straight
away.

## Choosing a rendering mode

Both modes share `src/App.tsx`, React Router, Parlour's LinkProvider adapter and the site map.
`src/site.tsx` supplies the site pages. The project catalogue and Markdown under
`src/content/docs/` supply the documentation. A Vite plugin compiles Markdown, excludes
draft projects from production, and creates separate chunks for article bodies and search text.

| | SPA (current release) | Static pages with hydration |
| --- | --- | --- |
| Build and preview | `pnpm build && pnpm preview` | `pnpm build:static && pnpm preview:static` |
| First response | One app shell. JavaScript renders the route. | The requested page already has readable HTML, links, heading IDs and metadata. |
| Hosting | Publish `dist/` with an SPA fallback. | Publish `dist-static/` with directory indexes and a real 404 response. |
| Tradeoff | Simple hosting and random featured projects on each visit. | More HTML to build and store. Featured projects use catalogue order to keep hydration stable. |

In static mode `scripts/build-static.mjs` builds the browser assets and a temporary server entry.
`src/entry-server.tsx` enumerates routes and rejects duplicate normalized paths. The server
bundle stays out of the published folder. No Node server is needed in production.
`routes.json` records each path, canonical URL, title, description and Markdown headings.
Rebuild when changing content. The static footer year is captured at build time.

Open `/docs/block-finder` before enabling JavaScript to try the native sidebar menu,
section links and tables. With JavaScript, React hydrates the page and subsequent links
use client navigation. The browser fetches the current article chunk to hydrate it.
Search terms are processed in the browser. Without JavaScript, `/search` provides an
index of links. The chapter-wide toggle appears only when it can work.

The release workflow and manual deploy command continue to publish the SPA.
See [hosting requirements](docs/deployment.md#static-html-option) before changing that.
Both production previews include analytics. Browser tests block external requests.

## Rendering checks

Run `pnpm exec playwright install chromium` once and `pnpm test:rendering` to check
the route manifest against both builds, including hydration, internal navigation,
direct search URLs, anchors and missing pages. Entry resources have gzip budgets of
140,000 bytes for JavaScript and 15,000 bytes for CSS. Article and search chunks are deferred.

## Mobile accessibility checks

Run `pnpm exec playwright install chromium` once, then `pnpm test:mobile`. This builds and previews the site locally, runs axe on Block Finder and the experience page at 390px, and checks keyboard scrolling, cancelled searches, query changes and browser history.
