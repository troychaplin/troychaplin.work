import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const browser = () => true
const server = () => false

// Hydration needs the same first render as the static document, even on /search?q=...
export function useInteractive() {
    return useSyncExternalStore(subscribe, browser, server)
}
