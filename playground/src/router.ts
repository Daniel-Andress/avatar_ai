import { useCallback, useEffect, useState } from 'react'

export type View = 'home' | 'playground' | 'gallery' | 'chat' | 'guide'

export interface Route {
  view: View
  character?: string
}

const VIEWS: View[] = ['home', 'playground', 'gallery', 'chat', 'guide']

/** `#/` (or no hash) is the home page; an old or unknown view opens the studio. */
function parse(hash: string): Route {
  const [view, character] = hash.replace(/^#\/?/, '').split('/')
  if (!view) return { view: 'home' }
  return { view: VIEWS.includes(view as View) ? (view as View) : 'playground', character: character || undefined }
}

/** Tiny hash router so a view and a character can be shared as a link. */
export function useRoute(): [Route, (next: Route) => void] {
  const [route, setRoute] = useState(() => parse(window.location.hash))

  useEffect(() => {
    const onHash = () => setRoute(parse(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = useCallback((next: Route) => {
    const hash = next.view === 'home' ? '#/' : `#/${next.view}${next.character ? `/${next.character}` : ''}`
    if (window.location.hash !== hash) window.location.hash = hash
    setRoute(next)
    window.scrollTo({ top: 0 })
  }, [])

  return [route, navigate]
}
