import { useRef } from 'react'
import { AVATARS, Avatar, getAvatar, type AvatarDefinition } from '../../../src'
import { CodeBlock } from '../components/CodePanel'
import { StaticAvatar } from '../components/StaticAvatar'
import { GROUPS } from '../catalog'
import { useI18n } from '../i18n'
import type { Route } from '../router'
import { CUSTOM_REQUEST_URL, SITE } from '../site'

/** Who greets visitors on the stage: one or two of each family. */
const HERO_CAST = ['green', 'pearl', 'teal', 'red', 'cyan', 'fuchsia']

/** A character for each feature, as its little illustration. */
const FEATURE_CAST = ['green', 'cyan', 'obsidian', 'blue', 'coral', 'mint']

/** Bit in three made-up brands' colors: what "your colors" means, at a glance. */
const BRAND_LOOKS: Record<string, string>[] = [
  { light: '#5eead4', base: '#0d9488', shade: '#115e59', hair: '#134e4a', visor: '#042f2e', led: '#ccfbf1', accent: '#2dd4bf' },
  { light: '#fdba74', base: '#ea580c', shade: '#9a3412', hair: '#7c2d12', visor: '#1c0a03', led: '#ffedd5', accent: '#fbbf24' },
  { light: '#c4b5fd', base: '#7c3aed', shade: '#5b21b6', hair: '#4c1d95', visor: '#160b2e', led: '#ede9fe', accent: '#f472b6' }
]

const pick = (ids: readonly string[]) => ids.map((id) => getAvatar(id)).filter((avatar): avatar is AvatarDefinition => !!avatar)

const STEP_CODE = [
  `npm install ${SITE.packageName}`,
  `import { Avatar } from '${SITE.packageName}/core'\nimport { tealAvatar } from '${SITE.packageName}/avatars/teal'`,
  `<Avatar\n  character={tealAvatar}\n  size={48}\n  working={isThinking}\n  speaking={isStreaming}\n/>`
]

/** The front door: what this is, the cast alive, and the way to the studio. */
export function HomeView({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const i18n = useI18n()
  const { t } = i18n
  const h = t.home
  const brandSection = useRef<HTMLElement>(null)
  const brandModel = getAvatar('blue')

  return (
    <div className="pg-home">
      <section className="pg-home-hero">
        <div className="pg-home-hero-text">
          <span className="pg-home-eyebrow">{h.eyebrow}</span>
          <h1>{h.title}</h1>
          <p className="pg-home-lead">{h.lead(AVATARS.length)}</p>
          <div className="pg-home-ctas">
            <button type="button" className="pg-button pg-button-primary pg-button-lg" onClick={() => onNavigate({ view: 'playground' })}>
              {h.ctaStudio}
            </button>
            <button type="button" className="pg-button pg-button-lg" onClick={() => onNavigate({ view: 'gallery' })}>
              {h.ctaGallery}
            </button>
            {SITE.repoUrl && (
              <a className="pg-button pg-button-lg pg-button-ghost" href={SITE.repoUrl} target="_blank" rel="noreferrer">
                {h.ctaRepo} ↗
              </a>
            )}
          </div>
          <CodeBlock code={STEP_CODE[0]} className="pg-home-install" />
        </div>

        <div className="pg-card pg-home-stage">
          <div className="pg-home-floor">
            {pick(HERO_CAST).map((avatar) => (
              <div key={avatar.id} className="pg-home-actor">
                <Avatar character={avatar} size={64} roam={150} />
              </div>
            ))}
          </div>
          <p className="pg-home-stage-hint">{h.stageHint}</p>
        </div>
      </section>

      <section className="pg-home-section">
        <header className="pg-home-section-head">
          <h2>{h.familiesTitle}</h2>
          <p>{h.familiesLead}</p>
        </header>
        <div className="pg-home-families">
          {GROUPS.map((group) => (
            <article key={group.style} className="pg-card pg-home-family">
              <div className="pg-home-family-head">
                <h3>{t.styles[group.style]}</h3>
                <span className="pg-muted">{h.count(group.items.length)}</span>
              </div>
              <p>{h.families[group.style]}</p>
              <ul className="pg-home-family-cast">
                {group.items.map((avatar) => (
                  <li key={avatar.id}>
                    <button
                      type="button"
                      className="pg-home-cast-button"
                      title={`${avatar.name} — ${i18n.text(avatar).tagline}`}
                      onClick={() => onNavigate({ view: 'playground', character: avatar.id })}
                    >
                      <StaticAvatar avatar={avatar} size={38} />
                      <span>{avatar.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="pg-home-section">
        <header className="pg-home-section-head">
          <h2>{h.featuresTitle}</h2>
        </header>
        <div className="pg-home-features">
          {h.features.map(([title, text], index) => {
            const avatar = pick(FEATURE_CAST)[index]
            return (
              <article key={title} className="pg-home-feature">
                {avatar && <StaticAvatar avatar={avatar} size={34} />}
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="pg-home-section">
        <header className="pg-home-section-head">
          <h2>{h.howTitle}</h2>
        </header>
        <ol className="pg-home-steps">
          {h.steps.map(([title, text], index) => (
            <li key={title} className="pg-card pg-home-step">
              <span className="pg-home-step-number">{index + 1}</span>
              <h3>{title}</h3>
              <p className="pg-muted">{text}</p>
              <CodeBlock code={STEP_CODE[index]} />
            </li>
          ))}
        </ol>
        <div className="pg-home-ways-cta">
          <button type="button" className="pg-button pg-button-lg" onClick={() => onNavigate({ view: 'guide' })}>
            {h.guideCta} →
          </button>
        </div>
      </section>

      <section className="pg-home-section">
        <header className="pg-home-section-head">
          <h2>{h.waysTitle}</h2>
        </header>
        <div className="pg-home-ways">
          {h.ways.map(([title, text]) => (
            <article key={title} className="pg-card pg-home-way">
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="pg-home-ways-cta">
          <button type="button" className="pg-button pg-button-primary pg-button-lg" onClick={() => onNavigate({ view: 'playground' })}>
            {h.waysCta}
          </button>
        </div>
      </section>

      {CUSTOM_REQUEST_URL && (
        <section ref={brandSection} className="pg-card pg-home-brand" aria-labelledby="pg-home-brand-title">
          <div className="pg-home-brand-text">
            <span className="pg-home-eyebrow">{h.brandEyebrow}</span>
            <h2 id="pg-home-brand-title">{h.brandTitle}</h2>
            <p className="pg-home-brand-lead">{h.brandLead}</p>
            <ul className="pg-home-brand-points">
              {h.brandPoints.map(([title, text]) => (
                <li key={title}>
                  <span className="pg-home-brand-check" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 12 12">
                      <path d="M2.5 6.2 L5 8.6 L9.6 3.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="pg-home-brand-ctas">
              <a className="pg-button pg-button-primary pg-button-lg" href={CUSTOM_REQUEST_URL} target="_blank" rel="noreferrer">
                {h.brandCta} ↗
              </a>
              {SITE.contactEmail && (
                <a className="pg-button pg-button-lg" href={`mailto:${SITE.contactEmail}`}>
                  {h.brandEmail}
                </a>
              )}
            </div>
            <p className="pg-home-brand-note">{h.brandPublic}</p>
            <p className="pg-home-brand-note">{h.brandLicense}</p>
          </div>

          {brandModel && (
            <div className="pg-home-brand-stage">
              <div className="pg-home-brand-row">
                {BRAND_LOOKS.map((look) => (
                  <div key={look.base} className="pg-home-brand-actor">
                    <Avatar character={brandModel} size={80} palette={look} />
                    <span className="pg-home-brand-swatches" aria-hidden="true">
                      {[look.light, look.base, look.accent].map((color) => (
                        <i key={color} style={{ background: color }} />
                      ))}
                    </span>
                  </div>
                ))}
              </div>
              <p className="pg-home-brand-caption">{h.brandCaption}</p>
            </div>
          )}
        </section>
      )}

      <footer className="pg-home-footer">
        <span>{h.footer}</span>
        <span className="pg-muted">{h.footerMade}</span>
        {CUSTOM_REQUEST_URL && (
          <button type="button" className="pg-home-footer-link" onClick={() => brandSection.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            {h.footerBrand}
          </button>
        )}
        {SITE.repoUrl && (
          <a href={SITE.repoUrl} target="_blank" rel="noreferrer">
            GitHub
          </a>
        )}
      </footer>
    </div>
  )
}
