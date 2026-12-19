import { useState, type ReactNode } from 'react'
import { Avatar, type AvatarDefinition } from '../../../src'
import { CodePanel, type CodeTab } from '../components/CodePanel'
import { DEFAULT_CHARACTER, GROUPS, exportNames, findCharacter } from '../catalog'
import { useI18n, type Strings } from '../i18n'
import type { Route } from '../router'
import { CUSTOM_REQUEST_URL, SITE } from '../site'

type Guide = Strings['guide']
type Moment = 'waiting' | 'streaming' | 'idle'

const PACKAGE = SITE.packageName
const EXAMPLE_URL = SITE.repoUrl ? `${SITE.repoUrl}/tree/main/examples/ai-chat` : ''
const ISSUES_URL = SITE.repoUrl ? `${SITE.repoUrl}/issues/new/choose` : ''
const PERSONALITY_URL = SITE.repoUrl ? `${SITE.repoUrl}#writing-your-own-personality` : ''

const SECTIONS = ['install', 'choose', 'connect', 'customize', 'react', 'frameworks', 'problems'] as const
type SectionId = (typeof SECTIONS)[number]

/** A step by step guide: install, pick, connect, customize, react, plus frameworks and common problems. */
export function GuideView({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const i18n = useI18n()
  const g = i18n.t.guide
  const [characterId, setCharacterId] = useState(DEFAULT_CHARACTER)
  const [moment, setMoment] = useState<Moment>('waiting')
  const avatar = findCharacter(characterId)
  const id = avatar.id

  // The top bar is taller on phones (two rows), so measure it instead of trusting a fixed margin.
  const goTo = (section: SectionId) => {
    const target = document.getElementById(`guide-${section}`)
    if (!target) return
    const bar = document.querySelector('.pg-topbar')?.getBoundingClientRect().height ?? 56
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - bar - 20, behavior: 'smooth' })
  }
  const openStudio = () => onNavigate({ view: 'playground', character: id })
  const current = g.connect.states.find(([state]) => state === moment)

  return (
    <div className="pg-guide">
      <nav className="pg-guide-toc" aria-label={g.toc}>
        <span className="pg-guide-toc-title">{g.toc}</span>
        {SECTIONS.map((section) => (
          <button key={section} type="button" onClick={() => goTo(section)}>
            {g.sections[section]}
          </button>
        ))}
      </nav>

      <div className="pg-guide-body">
        <header className="pg-guide-head">
          <div>
            <h1>{g.title}</h1>
            <p>{g.lead}</p>
          </div>
          <div className="pg-card pg-code-card">
            <CodePanel tabs={[{ id: 'summary', label: g.summary, code: summaryCode(id) }]} />
          </div>
        </header>

        <Section id="install" number={1} title={g.sections.install}>
          <p className="pg-guide-text">{g.install.text}</p>
          <div className="pg-card pg-code-card">
            <CodePanel tabs={installTabs()} />
          </div>
          <p className="pg-guide-note">{g.install.requires}</p>
        </Section>

        <Section id="choose" number={2} title={g.sections.choose}>
          <p className="pg-guide-text">{g.choose.text}</p>
          <div className="pg-guide-split">
            <div className="pg-card pg-guide-stage">
              <Avatar key={id} character={avatar} size={92} />
              <div className="pg-guide-stage-text">
                <strong>{avatar.name}</strong>
                <span>{i18n.text(avatar).tagline}</span>
              </div>
              <label className="pg-guide-pick">
                <span>{g.choose.pick}</span>
                <CharacterSelect value={id} onChange={setCharacterId} />
              </label>
            </div>
            <div className="pg-guide-stack">
              <div className="pg-card pg-code-card">
                <CodePanel tabs={chooseTabs(avatar, g)} />
              </div>
              <ul className="pg-guide-sizes">
                <li>
                  <strong>{g.choose.lean}</strong> {g.choose.leanSize}
                </li>
                <li>
                  <strong>{g.choose.all}</strong> {g.choose.allSize}
                </li>
              </ul>
              <div>
                <button type="button" className="pg-button" onClick={openStudio}>
                  {g.choose.studio}
                </button>
              </div>
            </div>
          </div>
        </Section>

        <Section id="connect" number={3} title={g.sections.connect}>
          <p className="pg-guide-text">{g.connect.text}</p>
          <div className="pg-guide-split">
            <div className="pg-card pg-guide-stage">
              <div className="pg-guide-moments" role="group" aria-label={g.connect.demo}>
                {g.connect.states.map(([state]) => (
                  <button key={state} type="button" aria-pressed={moment === state} onClick={() => setMoment(state)}>
                    {g.connect.moments[state]}
                  </button>
                ))}
              </div>
              <Avatar key={`${id}-connect`} character={avatar} size={92} working={moment === 'waiting'} speaking={moment === 'streaming'} allowSleep={false} />
              {current && (
                <p className="pg-guide-moment">
                  {current[2] ? <code>{`${current[2]}={true}`}</code> : <code>—</code>} {current[3]}
                </p>
              )}
            </div>
            <div className="pg-guide-stack">
              <ul className="pg-guide-states">
                {g.connect.states.map(([state, label, prop, what]) => (
                  <li key={state}>
                    <strong>{label}</strong>
                    <span>
                      {prop ? <code>{prop}</code> : null}
                      {prop ? ': ' : ''}
                      {what}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="pg-card pg-code-card">
            <CodePanel tabs={connectTabs(id, g)} />
          </div>
          <p className="pg-guide-note">{g.connect.reasoning}</p>
          {EXAMPLE_URL && (
            <p className="pg-guide-text">
              {g.connect.example}{' '}
              <a href={EXAMPLE_URL} target="_blank" rel="noreferrer">
                {g.connect.exampleLink} ↗
              </a>
            </p>
          )}
        </Section>

        <Section id="customize" number={4} title={g.sections.customize}>
          <p className="pg-guide-text">{g.customize.text}</p>
          <div className="pg-guide-split pg-guide-split-even">
            <dl className="pg-card pg-guide-props">
              {g.customize.props.map(([prop, what]) => (
                <div key={prop}>
                  <dt>
                    <code>{prop}</code>
                  </dt>
                  <dd>{what}</dd>
                </div>
              ))}
            </dl>
            <div className="pg-guide-stack">
              <div className="pg-card pg-code-card">
                <CodePanel tabs={[{ id: 'props', label: avatar.name, code: customizeCode(avatar) }]} />
              </div>
              <div>
                <button type="button" className="pg-button" onClick={openStudio}>
                  {g.customize.studio}
                </button>
              </div>
            </div>
          </div>
          <h3 className="pg-guide-subtitle">{g.customize.personalityTitle}</h3>
          <p className="pg-guide-text">{g.customize.personalityText}</p>
          <div className="pg-card pg-code-card">
            <CodePanel tabs={[{ id: 'personality', label: 'Lima', code: personalityCode(g) }]} />
          </div>
          {PERSONALITY_URL && (
            <p className="pg-guide-text">
              <a href={PERSONALITY_URL} target="_blank" rel="noreferrer">
                {g.customize.readme} ↗
              </a>
            </p>
          )}
        </Section>

        <Section id="react" number={5} title={g.sections.react}>
          <p className="pg-guide-text">{g.react.text}</p>
          <div className="pg-card pg-code-card">
            <CodePanel tabs={[{ id: 'ref', label: i18n.t.playground.tabs.ref, code: reactCode(id, g) }]} />
          </div>
          <p className="pg-guide-note">{g.react.list}</p>
        </Section>

        <Section id="frameworks" title={g.sections.frameworks}>
          <ul className="pg-guide-states">
            <li>
              <strong>Next.js</strong>
              <span>{g.frameworks.next}</span>
            </li>
            <li>
              <strong>Vite</strong>
              <span>{g.frameworks.vite}</span>
            </li>
            <li>
              <strong>Parcel, webpack</strong>
              <span>{g.frameworks.other}</span>
            </li>
          </ul>
          <div className="pg-card pg-code-card">
            <CodePanel tabs={frameworkTabs(g)} />
          </div>
        </Section>

        <Section id="problems" title={g.sections.problems}>
          <div className="pg-guide-faq">
            {g.problems.map(([question, answer]) => (
              <details key={question} className="pg-card">
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </Section>

        <section className="pg-card pg-guide-next" aria-labelledby="guide-next-title">
          <h2 id="guide-next-title">{g.nextTitle}</h2>
          <div className="pg-guide-next-links">
            <button type="button" className="pg-button pg-button-primary pg-button-lg" onClick={openStudio}>
              {g.nextStudio}
            </button>
            {ISSUES_URL && (
              <a className="pg-button pg-button-lg" href={ISSUES_URL} target="_blank" rel="noreferrer">
                {g.nextIssue} ↗
              </a>
            )}
            {CUSTOM_REQUEST_URL && (
              <a className="pg-button pg-button-lg pg-button-ghost" href={CUSTOM_REQUEST_URL} target="_blank" rel="noreferrer">
                {g.nextBrand} ↗
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

function Section({ id, number, title, children }: { id: SectionId; number?: number; title: string; children: ReactNode }) {
  return (
    <section id={`guide-${id}`} className="pg-guide-section" aria-labelledby={`guide-${id}-title`}>
      <header className="pg-guide-section-head">
        {number !== undefined && <span className="pg-home-step-number">{number}</span>}
        <h2 id={`guide-${id}-title`}>{title}</h2>
      </header>
      {children}
    </section>
  )
}

/** Every character, grouped by family. */
function CharacterSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { t, text } = useI18n()
  return (
    <select className="pg-input" value={value} onChange={(event) => onChange(event.target.value)}>
      {GROUPS.map((group) => (
        <optgroup key={group.style} label={t.styles[group.style]}>
          {group.items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} — {text(item).tagline}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}

// ---------------------------------------------------------------- snippets

function summaryCode(id: string) {
  return `// npm install ${PACKAGE}
import { Avatar } from '${PACKAGE}'

<Avatar
  character="${id}"
  working={isThinking}
  speaking={isStreaming}
/>`
}

function installTabs(): CodeTab[] {
  return [
    { id: 'npm', label: 'npm', code: `npm install ${PACKAGE}` },
    { id: 'pnpm', label: 'pnpm', code: `pnpm add ${PACKAGE}` },
    { id: 'yarn', label: 'yarn', code: `yarn add ${PACKAGE}` },
    { id: 'bun', label: 'bun', code: `bun add ${PACKAGE}` }
  ]
}

function chooseTabs(avatar: AvatarDefinition, g: Guide): CodeTab[] {
  const { definition } = exportNames(avatar.id)
  return [
    {
      id: 'lean',
      label: g.choose.lean,
      code: `import { Avatar } from '${PACKAGE}/core'
import { ${definition} } from '${PACKAGE}/avatars/${avatar.id}'

<Avatar character={${definition}} size={48} />`
    },
    {
      id: 'all',
      label: g.choose.all,
      code: `import { Avatar } from '${PACKAGE}'

<Avatar character="${avatar.id}" size={48} />`
    }
  ]
}

function connectTabs(id: string, g: Guide): CodeTab[] {
  const n = g.connect.notes
  const avatarJsx = (working: string, speaking: string) => `    <div>
      <Avatar
        character="${id}"
        size={48}
        working={${working}}
        speaking={${speaking}}
      />
      {/* ${n.rest} */}
    </div>`
  return [
    {
      id: 'ai-sdk',
      label: g.connect.aiSdk,
      code: `import { useChat } from '@ai-sdk/react'
import { Avatar } from '${PACKAGE}'

export function Assistant() {
  const { messages, sendMessage, status } = useChat()
  // ${n.status}

  return (
${avatarJsx("status === 'submitted'", "status === 'streaming'")}
  )
}`
    },
    {
      id: 'own',
      label: g.connect.own,
      code: `import { useState } from 'react'
import { Avatar } from '${PACKAGE}'

type Moment = 'idle' | 'waiting' | 'streaming'

export function Assistant() {
  const [moment, setMoment] = useState<Moment>('idle')
  const [answer, setAnswer] = useState('')

  async function ask(question: string) {
    setAnswer('')
    setMoment('waiting') // ${n.waiting}
    try {
      const response = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ question }) })
      const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader()
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        setMoment('streaming') // ${n.firstPiece}
        setAnswer((text) => text + value)
      }
    } finally {
      setMoment('idle') // ${n.done}
    }
  }

  return (
${avatarJsx("moment === 'waiting'", "moment === 'streaming'")}
  )
}`
    },
    {
      id: 'no-stream',
      label: g.connect.noStream,
      code: `import { useState } from 'react'
import { Avatar } from '${PACKAGE}'

type Moment = 'idle' | 'waiting' | 'streaming'

export function Assistant() {
  const [moment, setMoment] = useState<Moment>('idle')
  const [answer, setAnswer] = useState('')

  async function ask(question: string) {
    setMoment('waiting') // ${n.waiting}
    try {
      const response = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ question }) })
      const data = await response.json()
      setAnswer(data.answer)
      setMoment('streaming') // ${n.showing}
      setTimeout(() => setMoment('idle'), 1500)
    } catch {
      setMoment('idle')
    }
  }

  return (
${avatarJsx("moment === 'waiting'", "moment === 'streaming'")}
  )
}`
    }
  ]
}

function customizeCode(avatar: AvatarDefinition) {
  const key = Object.keys(avatar.palette)[0]
  const lines = [`character="${avatar.id}"`, 'size={64}', 'speed={0.8}', 'energy="calm"']
  if (key) lines.push(`palette={{ ${key}: '#f472b6' }}`)
  lines.push('roam={240}', 'allowSleep={false}')
  return `import { Avatar } from '${PACKAGE}'

<Avatar
${lines.map((line) => `  ${line}`).join('\n')}
/>`
}

function personalityCode(g: Guide) {
  return `import { Avatar, greenAvatar } from '${PACKAGE}'

// ${g.customize.personalityNote}
const sleepyLima = {
  ...greenAvatar,
  personality: {
    ...greenAvatar.personality,
    sleep: { ...greenAvatar.personality.sleep, drowsyAfterMs: 20_000, sleepAfterMs: 40_000 }
  }
}

<Avatar character={sleepyLima} size={48} />`
}

function reactCode(id: string, g: Guide) {
  const n = g.react.notes
  return `import { useRef } from 'react'
import { Avatar, type AvatarHandle } from '${PACKAGE}'

export function Assistant() {
  const avatar = useRef<AvatarHandle>(null)

  const onAnswer = () => avatar.current?.react('celebrate') // ${n.ready}
  const onError = () => avatar.current?.react('alert') // ${n.failed}
  const onOpen = () => avatar.current?.react('greet') // ${n.opened}

  return (
    <Avatar
      ref={avatar}
      character="${id}"
      size={48}
      // ${n.log}
      onActivity={(event) => console.log(event.kind, event.label)}
    />
  )
}`
}

function frameworkTabs(g: Guide): CodeTab[] {
  const n = g.frameworks.notes
  return [
    {
      id: 'next',
      label: 'Next.js',
      code: `// next.config.ts
export default {
  transpilePackages: ['${PACKAGE}']
}

// app/assistant-avatar.tsx
'use client' // ${n.client}

import { Avatar } from '${PACKAGE}/core'
import { greenAvatar } from '${PACKAGE}/avatars/green'

export function AssistantAvatar({ thinking, streaming }: { thinking: boolean; streaming: boolean }) {
  return <Avatar character={greenAvatar} size={48} working={thinking} speaking={streaming} />
}`
    },
    {
      id: 'vite',
      label: 'Vite',
      code: `// vite.config.ts, ${n.ssrOnly}
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  ssr: { noExternal: ['${PACKAGE}'] }
})`
    },
    {
      id: 'webpack',
      label: 'webpack',
      code: `// webpack.config.js
module.exports = {
  module: {
    rules: [{ test: /\\.css$/, use: ['style-loader', 'css-loader'] }]
  }
}`
    }
  ]
}
