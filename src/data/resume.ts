/*
  Resume content. Everything on the Resume pages reads from here, so this is the
  one file to edit. Entries wrapped in [square brackets] are placeholders.
*/

export const profile = {
    name: 'Troy Chaplin',
    role: 'WordPress & front-end developer',
    summary:
        'I build for the open web: WordPress plugins and block-editor tooling, React component libraries, and the design systems that tie them together. I care about accessibility, shipping things other people can use, and keeping one source of truth for design.',
    focus: ['Block editor', 'Accessibility', 'Design systems', 'Open source'],
}

export const links = {
    github: 'https://github.com/troychaplin',
    wordpress: 'https://profiles.wordpress.org/areziaal',
    x: 'https://x.com/troychaplin',
    bluesky: 'https://bsky.app/profile/troychaplin.bsky.social',
    linkedin: 'https://www.linkedin.com/in/troychaplin',
    npm: 'https://www.npmjs.com/~troychaplin',
}

export interface Role {
    title: string
    company: string
    start: string
    end: string
    summary: string
    highlights: string[]
    stack: string[]
}

// TODO: replace the placeholders with real roles, newest first.
export const experience: Role[] = [
    {
        title: '[Role title]',
        company: '[Company]',
        start: '[20XX]',
        end: 'Present',
        summary: '[One or two sentences on the team, the product and what you own.]',
        highlights: [
            '[A result you are proud of, with a number if you have one.]',
            '[A system, process or tool you introduced.]',
            '[Who you worked with and what changed because of it.]',
        ],
        stack: ['WordPress', 'PHP', 'React', 'TypeScript'],
    },
    {
        title: '[Role title]',
        company: '[Company]',
        start: '[20XX]',
        end: '[20XX]',
        summary: '[One or two sentences on the team, the product and what you own.]',
        highlights: [
            '[A result you are proud of, with a number if you have one.]',
            '[A system, process or tool you introduced.]',
        ],
        stack: ['WordPress', 'PHP', 'JavaScript', 'Sass'],
    },
]

export interface SkillGroup {
    id: string
    title: string
    items: string[]
}

export const skills: SkillGroup[] = [
    {
        id: 'wordpress',
        title: 'WordPress',
        items: [
            'Custom blocks and block.json',
            'Block themes and theme.json',
            'Plugin architecture, hooks and the REST API',
            'PHP',
            'Releasing and maintaining plugins on WordPress.org',
        ],
    },
    {
        id: 'front-end',
        title: 'Front end',
        items: ['React', 'TypeScript', 'Next.js', 'Vite', 'Sass and CSS custom properties'],
    },
    {
        id: 'design-systems',
        title: 'Design systems',
        items: [
            'Design tokens',
            'Component libraries',
            'Storybook and Storybook addons',
            'Generating theme.json from tokens',
        ],
    },
    {
        id: 'accessibility',
        title: 'Accessibility',
        items: [
            'WCAG 2.x',
            'Accessibility checks inside the block editor',
            'Keyboard and screen reader testing',
        ],
    },
    {
        id: 'tooling',
        title: 'Tooling',
        items: ['Git and GitHub Actions', 'npm package publishing', 'pnpm', 'Linting and type checking'],
    },
]
