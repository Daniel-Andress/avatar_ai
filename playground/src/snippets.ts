import type { AvatarDefinition, Energy } from '../../src'
import { exportNames } from './catalog'
import type { Strings } from './i18n'
import { SITE } from './site'

/** The comments inside the snippets, in the current language. */
type Notes = Strings['snippets']

export interface Settings {
  size: number
  speed: number
  energy: Energy
  roam: boolean
  working: boolean
  speaking: boolean
  allowSleep: boolean
  autonomous: boolean
  interactive: boolean
  palette: Record<string, string>
}

export const DEFAULT_SETTINGS: Settings = {
  size: 120,
  speed: 1,
  energy: 'normal',
  roam: true,
  working: false,
  speaking: false,
  allowSleep: true,
  autonomous: true,
  interactive: true,
  palette: {}
}

const PACKAGE = SITE.packageName

/** The lean imports: the core and this one character, nothing from the rest of the cast. */
function imports(avatar: AvatarDefinition, core: string[], own: string[]) {
  return `import { ${core.join(', ')} } from '${PACKAGE}/core'\nimport { ${own.join(', ')} } from '${PACKAGE}/avatars/${avatar.id}'`
}

function paletteLiteral(palette: Record<string, string>) {
  const entries = Object.entries(palette)
  return entries.length ? `{{ ${entries.map(([key, value]) => `${key}: '${value}'`).join(', ')} }}` : null
}

/** Options shared by <Avatar> and useAvatarBrain, as JSX attributes. */
function optionProps(settings: Settings) {
  const props: string[] = []
  if (settings.speed !== 1) props.push(`speed={${settings.speed}}`)
  if (settings.energy !== 'normal') props.push(`energy="${settings.energy}"`)
  if (settings.working) props.push('working={isThinking}')
  if (settings.speaking) props.push('speaking={isStreaming}')
  if (!settings.allowSleep) props.push('allowSleep={false}')
  if (!settings.autonomous) props.push('autonomous={false}')
  if (!settings.interactive) props.push('interactive={false}')
  return props
}

function jsx(tag: string, props: string[], indent = '') {
  if (props.length <= 3) return `${indent}<${tag} ${props.join(' ')} />`
  return `${indent}<${tag}\n${props.map((prop) => `${indent}  ${prop}`).join('\n')}\n${indent}/>`
}

function hostNote(settings: Settings, text: Notes) {
  const notes = []
  if (settings.working) notes.push(text.thinking)
  if (settings.speaking) notes.push(text.streaming)
  return notes.map((note) => `// ${note}\n`).join('')
}

export function componentSnippet(avatar: AvatarDefinition, settings: Settings, roamWidth: number, text: Notes) {
  const { definition } = exportNames(avatar.id)
  const props = [`character={${definition}}`, `size={${settings.size}}`]
  if (settings.roam) props.push(`roam={${roamWidth}}`)
  props.push(...optionProps(settings))
  const palette = paletteLiteral(settings.palette)
  if (palette) props.push(`palette=${palette}`)
  return `${imports(avatar, ['Avatar'], [definition])}\n\n${hostNote(settings, text)}${jsx('Avatar', props)}`
}

export function refSnippet(avatar: AvatarDefinition, settings: Settings, text: Notes) {
  const { definition } = exportNames(avatar.id)
  const signature = avatar.personality.signature
  return `import { useRef } from 'react'
${imports(avatar, ['Avatar', 'type AvatarHandle'], [definition])}

export function Assistant() {
  const avatar = useRef<AvatarHandle>(null)

  // ${text.anywhere}
  const celebrate = () => avatar.current?.react('celebrate')
  const poke = () => avatar.current?.simulate('poke')
${signature ? `  const signature = () => avatar.current?.play('${signature}')\n` : ''}
  return <Avatar ref={avatar} character={${definition}} size={${settings.size}} />
}

// ${text.allCast(avatar.id)}`
}

export function hookSnippet(avatar: AvatarDefinition, settings: Settings) {
  const { component, definition } = exportNames(avatar.id)
  const options = [
    settings.speed !== 1 && `speed: ${settings.speed}`,
    settings.energy !== 'normal' && `energy: '${settings.energy}'`,
    settings.working && 'working: isThinking',
    settings.speaking && 'speaking: isStreaming',
    !settings.allowSleep && 'allowSleep: false',
    !settings.autonomous && 'autonomous: false',
    !settings.interactive && 'interactive: false',
    'onActivity: (event) => console.log(event.label)'
  ].filter(Boolean)
  const props = ['rootRef={brain.ref}', 'face={brain.face}', `size={${settings.size}}`]
  if (settings.speed !== 1) props.push(`speed={${settings.speed}}`)
  const palette = paletteLiteral(settings.palette)
  if (palette) props.push(`palette=${palette}`)
  return `${imports(avatar, ['useAvatarBrain'], [component, definition])}

export function Assistant() {
  const brain = useAvatarBrain(${definition}.personality, {
${options.map((option) => `    ${option}`).join(',\n')}
  })

  return (
${jsx(component, props, '    ')}
  )
}`
}
