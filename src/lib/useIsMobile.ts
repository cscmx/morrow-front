import { useSyncExternalStore } from 'react'

// Same breakpoint as Tailwind's `lg`: below 1024px the layout is mobile/tablet.
const QUERY = '(max-width: 1023px)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
