import { useEffect, useState } from 'react'
import { StaticAvatar } from './components/StaticAvatar'
import { DEFAULT_CHARACTER, findCharacter } from './catalog'
import { useI18n } from './i18n'
import { SITE } from './site'
import { useRoute, type View } from './router'
import { ChatView } from './views/ChatView'
import { GalleryView } from './views/GalleryView'
import { GuideView } from './views/GuideView'
import { HomeView } from './views/HomeView'
import { PlaygroundView } from './views/PlaygroundView'

const NAV: View[] = ['home', 'playground', 'gallery', 'chat', 'guide']

type Theme = 'light' | 'dark'

function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'))
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('avatar-ai-theme', theme)
    } catch {
      // Storage can be unavailable (private mode, file://); the theme still applies.
    }
  }, [theme])
  return [theme, () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))]
}

export function App() {
  const [route, navigate] = useRoute()
  const [theme, toggleTheme] = useTheme()
  const { t, toggleLang } = useI18n()
  const character = findCharacter(route.character)

  return (
    <div className="pg-app">
      <header className="pg-topbar">
        <a
          className="pg-brand"
          href="#/"
          onClick={(event) => {
            event.preventDefault()
            navigate({ view: 'home' })
          }}
        >
          <StaticAvatar avatar={findCharacter(DEFAULT_CHARACTER)} size={26} />
          <span>Avatar AI</span>
          <span className="pg-version">v3 beta</span>
        </a>
        <nav className="pg-nav" aria-label={t.nav.views}>
          {NAV.map((view) => (
            <button
              key={view}
              type="button"
              className={route.view === view ? 'is-active' : undefined}
              aria-current={route.view === view ? 'page' : undefined}
              onClick={() => navigate({ view, character: view === 'playground' ? character.id : undefined })}
            >
              {t.nav[view]}
            </button>
          ))}
        </nav>
        <div className="pg-topbar-tools">
          {SITE.repoUrl && (
            <a className="pg-icon-button" href={SITE.repoUrl} target="_blank" rel="noreferrer" aria-label={t.nav.repo} title={t.nav.repo}>
              <GitHubIcon />
            </a>
          )}
          <button type="button" className="pg-icon-button pg-lang-button" onClick={toggleLang} aria-label={t.language.switchTo} title={t.language.switchTo}>
            {t.language.short}
          </button>
          <button
            type="button"
            className="pg-icon-button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.theme.toLight : t.theme.toDark}
            title={theme === 'dark' ? t.theme.light : t.theme.dark}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </header>

      <main className="pg-main">
        {route.view === 'home' && <HomeView onNavigate={navigate} />}
        {route.view === 'gallery' && <GalleryView onOpen={(id) => navigate({ view: 'playground', character: id })} />}
        {route.view === 'chat' && <ChatView onNavigate={navigate} />}
        {route.view === 'guide' && <GuideView onNavigate={navigate} />}
        {route.view === 'playground' && (
          <PlaygroundView avatar={character} onSelect={(id) => navigate({ view: 'playground', character: id })} />
        )}
      </main>
    </div>
  )
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  )
}
