import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AvatarEngine, createFace } from '../src/core/engine'
import { INTERACTIONS, REACTIONS } from '../src/core/personality'
import type { Expression } from '../src/core/types'
import { AVATARS, Avatar } from '../src'

const EXPRESSIONS: Expression[] = ['normal', 'happy', 'surprised', 'focused', 'sleepy', 'nervous', 'grumpy', 'proud']
// Every activity any character sets (each character ignores the ones that aren't its own).
const ACTIVITIES = [
  // Lima, Sweep, Nube
  'dizzy', 'blush', 'bounce', 'sigh', 'sweep', 'clean', 'vibe', 'yawn', 'breeze', 'snooze', 'sleep', 'snore',
  'rain', 'rainbow', 'windy', 'startle', 'waking', 'puff', 'dream', 'think',
  // Noir, Mochi, Orbita, Drop
  'fade', 'teleport', 'appear', 'peek', 'meditate', 'glow', 'eclipse', 'jiggle', 'stretch', 'melt', 'crouch',
  'hiss', 'knead', 'loaf', 'pulse', 'orbit', 'spin', 'twirl', 'stargaze', 'hide', 'flick', 'leak', 'splash',
  'slosh', 'breathe', 'shy', 'ripple',
  // Bit, Spark, Blossom, Buro, Sunny
  'scan', 'signal', 'confused', 'alert', 'love', 'error', 'compute', 'glitch', 'off', 'boot', 'low-battery',
  'screensaver', 'panic', 'eureka', 'pace', 'worry', 'jolt', 'flicker', 'static', 'faint', 'blossom', 'giggle',
  'hearts', 'hum', 'bloom', 'daydream', 'dance', 'pout', 'files', 'watch', 'coffee', 'stamp', 'tie', 'glare',
  'steam', 'flattered', 'burst', 'shine', 'clap', 'wave', 'sulk', 'overheat', 'sunrise', 'twinkle',
  'combo-1', 'combo-3', 'combo-5', 'combo-9',
  // Rune, Kilo, Byte, Eco
  'spell', 'grimoire', 'levitate', 'levelup', 'ponder', 'shield', 'smoke', 'sparkle', 'gust', 'warp', 'arrive', 'bow',
  'candle', 'slumber', 'treasure', 'swing', 'hunt', 'potion', 'salute', 'ready', 'block', 'hit', 'ko', 'cheer', 'brace',
  'victory', 'campfire', 'camp', 'squish', 'stretch', 'curious', 'giggle', 'split', 'munch', 'scatter', 'tear', 'dig',
  'rise', 'blown', 'purr', 'bounce', 'melt', 'puddle', 'chime', 'listen', 'tune', 'echo', 'blip', 'feedback', 'mute',
  'doppler', 'murmur', 'lull', 'flatline'
]

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe.each(AVATARS.map((avatar) => [avatar.name, avatar] as const))('%s', (_name, avatar) => {
  it('has complete metadata', () => {
    expect(avatar.description.length).toBeGreaterThan(20)
    expect(avatar.traits.length).toBeGreaterThan(0)
    expect(avatar.personality.signature && avatar.personality.habits?.[avatar.personality.signature]).toBeTruthy()
  })

  it('styles every palette color it declares', () => {
    const css = readFileSync(`src/avatars/${avatar.id}_avatar/render/${avatar.id}-avatar.css`, 'utf8')
    const keys = Object.keys(avatar.palette)
    expect(keys.length).toBeGreaterThan(0)
    for (const key of keys) expect(css, `--ag-c-${key}`).toContain(`--ag-c-${key})`)
  })

  it('draws every expression, activity and state', () => {
    const { Component } = avatar
    const faces = [
      ...EXPRESSIONS.map((expression) => createFace({ expression })),
      ...ACTIVITIES.map((activity) => createFace({ activity })),
      ...ACTIVITIES.map((activity) => createFace({ activity, vigilance: 'asleep', blink: true, facing: -1 })),
      createFace({ vigilance: 'drowsy', expression: 'sleepy' }),
      createFace({ vigilance: 'asleep', expression: 'sleepy', blink: true }),
      createFace({ working: true, speaking: true, wink: 'left', motion: 'pop', gait: 'hop', x: 1, travelMs: 400 }),
      createFace({ mosquito: { x: 2, y: -1, scale: 1 } })
    ]
    for (const face of faces) {
      const html = renderToString(<Component face={face} size={64} stageWidth={192} />)
      expect(html).toContain('ag-avatar')
      expect(html).toContain('role="img"')
    }
  })

  it('renders through <Avatar> with an accessible name', () => {
    const html = renderToString(<Avatar character={avatar} size={40} roam />)
    expect(html).toContain(`aria-label="${avatar.name}"`)
    expect(html).toContain('width:120px')
  })

  it('finishes every habit, reaction and interaction', () => {
    const engine = new AvatarEngine(avatar.personality, { autonomous: false, trackPointer: false })
    engine.start()
    const run = (trigger: () => void) => {
      trigger()
      vi.advanceTimersByTime(65_000)
      expect(engine.getMood().doing).toBeNull()
      engine.react('wake')
      vi.advanceTimersByTime(5000)
    }
    for (const habitId of Object.keys(engine.habits)) run(() => engine.play(habitId))
    for (const reaction of REACTIONS) run(() => engine.react(reaction.id))
    for (const interaction of INTERACTIONS) run(() => engine.simulate(interaction.id))
    engine.setOptions({ working: true })
    vi.advanceTimersByTime(3000)
    expect(engine.getMood().doing).toBe('working')
    run(() => engine.setOptions({ working: false }))
    engine.destroy()
  })
})
