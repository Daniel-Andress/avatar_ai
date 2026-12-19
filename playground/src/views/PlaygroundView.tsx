import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Avatar, BASIC_HABITS, INTERACTIONS, REACTIONS, type ActivityEvent, type AvatarDefinition, type AvatarHandle, type Mood } from '../../../src'
import { CodePanel } from '../components/CodePanel'
import { Meter, Section, Segmented, Slider, Toggle } from '../components/controls'
import { StaticAvatar } from '../components/StaticAvatar'
import { UsePanel } from '../components/UsePanel'
import { GROUPS } from '../catalog'
import { energyOptions } from '../components/energy'
import { useI18n } from '../i18n'
import { DEFAULT_SETTINGS, componentSnippet, hookSnippet, refSnippet, type Settings } from '../snippets'

interface LogEntry extends ActivityEvent {
  key: number
}

export function PlaygroundView({ avatar, onSelect }: { avatar: AvatarDefinition; onSelect: (id: string) => void }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [log, setLog] = useState<LogEntry[]>([])
  const avatarRef = useRef<AvatarHandle>(null)
  const floorRef = useRef<HTMLDivElement>(null)
  const roamWidth = useElementWidth(floorRef)
  const logKey = useRef(0)
  const i18n = useI18n()
  const { t } = i18n
  const p = t.playground
  const text = i18n.text(avatar)

  const set = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }))
  }, [])

  // A new character starts with its own colors and a clean log.
  useEffect(() => {
    setSettings((current) => ({ ...current, palette: {} }))
    setLog([])
  }, [avatar.id])

  const onActivity = useCallback((event: ActivityEvent) => {
    setLog((current) => [{ ...event, key: logKey.current++ }, ...current].slice(0, 40))
  }, [])

  const strip = Math.max(settings.size, roamWidth - 24)
  const habits = Object.keys(avatar.personality.habits ?? {})
  const signatureId = avatar.personality.signature
  const signature = signatureId ? i18n.habit(avatar, signatureId) : undefined

  const labelFor = useCallback((id: string) => i18n.doing(avatar, id), [i18n, avatar])

  const tabs = useMemo(
    () => [
      { id: 'component', label: p.tabs.component, code: componentSnippet(avatar, settings, Math.round(strip), t.snippets) },
      { id: 'ref', label: p.tabs.ref, code: refSnippet(avatar, settings, t.snippets) },
      { id: 'hook', label: p.tabs.hook, code: hookSnippet(avatar, settings) }
    ],
    [avatar, settings, strip, p, t.snippets]
  )

  return (
    <div className="pg-workspace">
      <CastList active={avatar.id} onSelect={onSelect} />

      <div className="pg-center">
        <section className="pg-stage" aria-label={p.stage(avatar.name)}>
          <header className="pg-stage-head">
            <div className="pg-stage-title">
              <h1>
                {avatar.name}
                {signature && <span className="pg-badge pg-badge-accent" title={t.signature}>{signature}</span>}
              </h1>
              <p>{text.tagline}</p>
            </div>
            <StatusPanel avatarRef={avatarRef} labelFor={labelFor} />
          </header>

          <div className="pg-stage-floor" ref={floorRef}>
            <Avatar
              key={avatar.id}
              ref={avatarRef}
              character={avatar}
              size={settings.size}
              roam={settings.roam ? strip : false}
              speed={settings.speed}
              energy={settings.energy}
              working={settings.working}
              speaking={settings.speaking}
              allowSleep={settings.allowSleep}
              autonomous={settings.autonomous}
              interactive={settings.interactive}
              palette={settings.palette}
              onActivity={onActivity}
            />
          </div>

          <footer className="pg-stage-foot">
            {settings.interactive ? (
              <ul className="pg-hints">
                {p.hints.map(([key, what]) => (
                  <li key={key}><kbd>{key}</kbd> {what}</li>
                ))}
              </ul>
            ) : (
              <span className="pg-muted">{p.pointerOff}</span>
            )}
          </footer>
        </section>

        <div className="pg-below-stage">
          <UsePanel avatar={avatar} />
          <section className="pg-card pg-about">
            <h2>{p.personality}</h2>
            <p>{text.description}</p>
            <div className="pg-chips">
              {text.traits.map((trait) => (
                <span key={trait} className="pg-chip">{trait}</span>
              ))}
            </div>
            <dl className="pg-facts">
              <div>
                <dt>{p.moves}</dt>
                <dd>{text.movement}</dd>
              </div>
              <div>
                <dt>{p.style}</dt>
                <dd>{t.styles[avatar.style]}</dd>
              </div>
            </dl>
          </section>
          <section className="pg-card pg-code-card">
            <CodePanel tabs={tabs} />
          </section>
        </div>
      </div>

      <aside className="pg-inspector" aria-label={p.settings}>
        <Section
          title={p.appearance}
          aside={
            <button type="button" className="pg-button pg-button-ghost pg-button-sm" onClick={() => setSettings(DEFAULT_SETTINGS)}>
              {p.reset}
            </button>
          }
        >
          <Slider label={p.size} value={settings.size} min={24} max={240} step={4} format={(v) => `${v}px`} onChange={(v) => set('size', v)} />
          <Slider label={p.speed} value={settings.speed} min={0.25} max={2} step={0.05} format={(v) => `${v.toFixed(2)}×`} onChange={(v) => set('speed', v)} />
          <Segmented label={p.energy} value={settings.energy} options={energyOptions(t)} onChange={(v) => set('energy', v)} />
          <Toggle label={p.roam} hint={p.roamHint} checked={settings.roam} onChange={(v) => set('roam', v)} />
          <PaletteEditor avatar={avatar} value={settings.palette} onChange={(v) => set('palette', v)} />
        </Section>

        <Section title={p.host}>
          <Toggle label={p.working} hint={p.workingHint} checked={settings.working} onChange={(v) => set('working', v)} />
          <Toggle label={p.speaking} hint={p.speakingHint} checked={settings.speaking} onChange={(v) => set('speaking', v)} />
        </Section>

        <Section title={p.behavior}>
          <Toggle label={p.autonomous} hint={p.autonomousHint} checked={settings.autonomous} onChange={(v) => set('autonomous', v)} />
          <Toggle label={p.allowSleep} hint={p.allowSleepHint} checked={settings.allowSleep} onChange={(v) => set('allowSleep', v)} />
          <Toggle label={p.interactive} hint={p.interactiveHint} checked={settings.interactive} onChange={(v) => set('interactive', v)} />
        </Section>

        {habits.length > 0 && (
          <Section title={p.habits}>
            <div className="pg-actions">
              {habits.map((id) => (
                <button key={id} type="button" className="pg-button" onClick={() => avatarRef.current?.play(id)}>
                  {i18n.habit(avatar, id)}
                  {id === signatureId && <span className="pg-star" title={t.signature}>★</span>}
                </button>
              ))}
            </div>
            <details className="pg-details">
              <summary>{p.everyday}</summary>
              <div className="pg-actions">
                {Object.keys(BASIC_HABITS).map((id) => (
                  <button key={id} type="button" className="pg-button pg-button-sm" onClick={() => avatarRef.current?.play(id)}>
                    {i18n.habit(avatar, id)}
                  </button>
                ))}
              </div>
            </details>
          </Section>
        )}

        <Section title={p.reactions}>
          <div className="pg-actions">
            {REACTIONS.map((reaction) => (
              <button key={reaction.id} type="button" className="pg-button pg-button-sm" onClick={() => avatarRef.current?.react(reaction.id)}>
                {i18n.reaction(reaction.id)}
              </button>
            ))}
          </div>
        </Section>

        <Section title={p.simulate}>
          <div className="pg-actions">
            {INTERACTIONS.map((interaction) => {
              const local = i18n.interaction(interaction.id)
              return (
                <button
                  key={interaction.id}
                  type="button"
                  className="pg-button pg-button-sm"
                  title={local.hint}
                  onClick={() => avatarRef.current?.simulate(interaction.id)}
                >
                  {local.label}
                </button>
              )
            })}
          </div>
        </Section>

        <Section
          title={p.activity}
          aside={
            log.length > 0 && (
              <button type="button" className="pg-button pg-button-ghost pg-button-sm" onClick={() => setLog([])}>
                {p.clear}
              </button>
            )
          }
        >
          {log.length === 0 ? (
            <p className="pg-muted pg-empty">{p.empty}</p>
          ) : (
            <ol className="pg-log">
              {log.map((entry) => (
                <li key={entry.key}>
                  <time>{formatTime(entry.at)}</time>
                  <span className={`pg-log-kind pg-log-${entry.kind}`}>{t.kinds[entry.kind]}</span>
                  <span className="pg-log-label">{i18n.event(avatar, entry)}</span>
                </li>
              ))}
            </ol>
          )}
        </Section>
      </aside>
    </div>
  )
}

function CastList({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const i18n = useI18n()
  const { t } = i18n
  const needle = fold(query.trim())
  const matches = (avatar: AvatarDefinition) => {
    if (!needle) return true
    const text = i18n.text(avatar)
    return [avatar.name, text.tagline, ...text.traits, avatar.tagline, ...avatar.traits].some((value) => fold(value).includes(needle))
  }

  return (
    <nav className="pg-cast" aria-label={t.playground.characters}>
      <input
        type="search"
        className="pg-input"
        placeholder={t.playground.search}
        aria-label={t.playground.search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {GROUPS.map((group) => {
        const items = group.items.filter(matches)
        if (!items.length) return null
        return (
          <div key={group.style} className="pg-cast-group">
            <h2>{t.styles[group.style]}</h2>
            <ul>
              {items.map((avatar) => (
                <li key={avatar.id}>
                  <button
                    type="button"
                    className={`pg-cast-item${avatar.id === active ? ' is-active' : ''}`}
                    aria-current={avatar.id === active ? 'page' : undefined}
                    onClick={() => onSelect(avatar.id)}
                  >
                    <StaticAvatar avatar={avatar} size={30} />
                    <span className="pg-cast-text">
                      <strong>{avatar.name}</strong>
                      <small>{i18n.text(avatar).tagline}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}

/** Polls the character's mood; lives in its own component so the stage does not re-render. */
function StatusPanel({
  avatarRef,
  labelFor
}: {
  avatarRef: React.RefObject<AvatarHandle | null>
  labelFor: (id: string) => string
}) {
  const [mood, setMood] = useState<Mood | null>(null)
  const { t } = useI18n()

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = avatarRef.current?.getMood()
      if (next) setMood(next)
    }, 250)
    return () => window.clearInterval(timer)
  }, [avatarRef])

  if (!mood) return <div className="pg-status" />
  return (
    <div className="pg-status">
      <div className="pg-status-line">
        <span className={`pg-pill pg-pill-${mood.vigilance}`}>{t.vigilance[mood.vigilance]}</span>
        <span className="pg-doing">{mood.doing ? labelFor(mood.doing) : t.idle}</span>
      </div>
      <div className="pg-meters">
        <Meter label={t.meters.boredom} value={mood.boredom} tone="var(--pg-meter-boredom)" />
        <Meter label={t.meters.annoyance} value={mood.annoyance} tone="var(--pg-meter-annoyance)" />
        <Meter label={t.meters.excitement} value={mood.excitement} tone="var(--pg-meter-excitement)" />
      </div>
    </div>
  )
}

function PaletteEditor({
  avatar,
  value,
  onChange
}: {
  avatar: AvatarDefinition
  value: Record<string, string>
  onChange: (palette: Record<string, string>) => void
}) {
  const keys = Object.keys(avatar.palette)
  const { t } = useI18n()
  if (!keys.length) return null
  const edited = Object.keys(value).length > 0
  return (
    <div className="pg-field">
      <div className="pg-field-row">
        <span className="pg-field-label">{t.playground.palette}</span>
        {edited && (
          <button type="button" className="pg-link" onClick={() => onChange({})}>
            {t.playground.restore}
          </button>
        )}
      </div>
      <div className="pg-swatches">
        {keys.map((key) => (
          <label key={key} className="pg-swatch" title={key}>
            <input
              type="color"
              value={toHex6(value[key] ?? avatar.palette[key])}
              onChange={(event) => onChange({ ...value, [key]: event.target.value })}
            />
            <span>{key}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

function useElementWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return width
}

function toHex6(color: string) {
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(color)
  return short ? `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}` : color
}

/** Lowercase without accents, so «energico» finds «Enérgico». */
const fold = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const formatTime = (at: number) =>
  new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
