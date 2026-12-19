import { useEffect, useRef, useState } from 'react'
import { AVATARS, Avatar } from '../../../src'
import { CodePanel } from '../components/CodePanel'
import { StaticAvatar } from '../components/StaticAvatar'
import { findCharacter } from '../catalog'
import { useI18n } from '../i18n'
import type { Route } from '../router'

type Phase = 'idle' | 'thinking' | 'speaking'

interface Message {
  id: number
  from: 'user' | 'assistant'
  text: string
}

const WIRING = `import { Avatar } from 'avatar-ai'

export function AssistantHeader({ status }) {
  return (
    <Avatar
      character="cyan"
      size={40}
      working={status === 'thinking'}
      speaking={status === 'streaming'}
    />
  )
}`

/** The characters where they belong: next to an assistant that thinks and answers. */
export function ChatView({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const i18n = useI18n()
  const { t } = i18n
  const c = t.chat
  const prompts = c.prompts
  const [characterId, setCharacterId] = useState('cyan')
  const character = findCharacter(characterId)
  const [phase, setPhase] = useState<Phase>('idle')
  // The greeting (id 0) is drawn in the current language, so switching languages also changes it.
  const [messages, setMessages] = useState<Message[]>(() => [{ id: 0, from: 'assistant', text: '' }])
  const [draft, setDraft] = useState('')
  const timers = useRef<number[]>([])
  const nextId = useRef(1)
  const turn = useRef(0)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight })
  }, [messages, phase])

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const send = (text: string) => {
    const question = text.trim()
    if (!question || phase !== 'idle') return
    const known = prompts.find((prompt) => prompt.question === question)
    const answer = known?.answer ?? prompts[turn.current++ % prompts.length].answer
    setMessages((current) => [...current, { id: nextId.current++, from: 'user', text: question }])
    setDraft('')
    setPhase('thinking')
    later(1500 + Math.random() * 900, () => {
      const id = nextId.current++
      setPhase('speaking')
      setMessages((current) => [...current, { id, from: 'assistant', text: '' }])
      let shown = 0
      const tick = () => {
        shown = Math.min(answer.length, shown + 2 + Math.floor(Math.random() * 3))
        setMessages((current) => current.map((message) => (message.id === id ? { ...message, text: answer.slice(0, shown) } : message)))
        if (shown < answer.length) later(28, tick)
        else setPhase('idle')
      }
      tick()
    })
  }

  const status = phase === 'thinking' ? c.thinking : phase === 'speaking' ? c.typing : c.online
  const lastAssistant = [...messages].reverse().find((message) => message.from === 'assistant')?.id

  return (
    <div className="pg-page pg-chat-page">
      <header className="pg-page-head">
        <div>
          <h1>{c.title}</h1>
          <p>{c.subtitle}</p>
        </div>
        <label className="pg-select-field">
          <span>{c.character}</span>
          <select className="pg-input" value={character.id} onChange={(event) => setCharacterId(event.target.value)}>
            {AVATARS.map((avatar) => (
              <option key={avatar.id} value={avatar.id}>
                {avatar.name} — {i18n.text(avatar).tagline}
              </option>
            ))}
          </select>
        </label>
      </header>

      <div className="pg-chat-layout">
        <section className="pg-card pg-chat" aria-label={c.chat}>
          <header className="pg-chat-head">
            <Avatar key={character.id} character={character} size={40} working={phase === 'thinking'} speaking={phase === 'speaking'} />
            <div>
              <strong>{character.name}</strong>
              <span className={`pg-chat-status pg-chat-${phase}`}>{status}</span>
            </div>
          </header>

          <div className="pg-chat-log" ref={scroller} aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`pg-msg pg-msg-${message.from}`}>
                {message.from === 'assistant' &&
                  (message.id === lastAssistant && phase !== 'thinking' ? (
                    <Avatar key={`${character.id}-${message.id}`} character={character} size={28} speaking={phase === 'speaking'} allowSleep={false} />
                  ) : (
                    <StaticAvatar avatar={character} size={28} />
                  ))}
                <p>{(message.id === 0 ? c.greeting : message.text) || '\u00a0'}</p>
              </div>
            ))}
            {phase === 'thinking' && (
              <div className="pg-msg pg-msg-assistant">
                <Avatar key={`${character.id}-thinking`} character={character} size={28} working allowSleep={false} />
                <p className="pg-typing" aria-label={c.thinking}>
                  <span />
                  <span />
                  <span />
                </p>
              </div>
            )}
          </div>

          <div className="pg-suggestions">
            {prompts.map((prompt) => (
              <button key={prompt.question} type="button" className="pg-chip pg-chip-button" disabled={phase !== 'idle'} onClick={() => send(prompt.question)}>
                {prompt.question}
              </button>
            ))}
          </div>

          <form
            className="pg-composer"
            onSubmit={(event) => {
              event.preventDefault()
              send(draft)
            }}
          >
            <input className="pg-input" placeholder={c.message(character.name)} value={draft} onChange={(event) => setDraft(event.target.value)} />
            <button type="submit" className="pg-button pg-button-primary" disabled={!draft.trim() || phase !== 'idle'}>
              {c.send}
            </button>
          </form>
        </section>

        <aside className="pg-chat-aside">
          <section className="pg-card">
            <h2>{c.wiredTitle}</h2>
            <p className="pg-muted">{c.wiredText}</p>
            <ol className="pg-steps">
              {c.steps.map(([state, prop, what]) => (
                <li key={state}>
                  <b>{state}</b>
                  {prop && (
                    <>
                      {' → '}
                      <code>{prop}</code>
                    </>
                  )}
                  : {what}
                </li>
              ))}
            </ol>
            <button type="button" className="pg-link-button" onClick={() => onNavigate({ view: 'guide' })}>
              {c.guideLink} →
            </button>
          </section>
          <section className="pg-card pg-code-card">
            <CodePanel tabs={[{ id: 'wiring', label: t.playground.tabs.component, code: WIRING }]} />
          </section>
        </aside>
      </div>
    </div>
  )
}
