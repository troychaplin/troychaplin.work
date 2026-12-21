declare module 'virtual:docs' {
    const files: {
        file: string
        data: Record<string, string>
        headings: { href: string; label: string; level: 2 | 3 }[]
        hasBody: boolean
        load: () => Promise<string>
    }[]
    export default files
}

declare module 'virtual:search-text' {
    const text: Record<string, string>
    export default text
}
