import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AvatarEngine, type AvatarEngineOptions } from '../src/core/engine'
import type { Personality } from '../src/core/personality'
import type { ActivityEvent } from '../src/core/types'

/** Element centered on (50, 50). */
function fakeElement(): HTMLElement {
  return {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0 }),
    querySelector: () => null,
    addEventListener: () => {},
    removeEventListener: () => {}
  } as unknown as HTMLElement
}

/** No spontaneous habits unless a test asks for them. */
const QUIET: Personality = { idle: { intervalMs: [1e9, 1e9] }, blink: { intervalMs: [1e9, 1e9] } }

let engines: AvatarEngine[] = []

function makeEngine(personality: Personality, options: AvatarEngineOptions = {}) {
  const events: ActivityEvent[] = []
  const engine = new AvatarEngine({ ...QUIET, ...personality }, {
    trackPointer: false,
    ...options,
    onActivity: (event) => events.push(event)
  })
  engine.start()
  engines.push(engine)
  return { engine, events, ids: () => events.map((event) => event.id) }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  engines.forEach((engine) => engine.destroy())
  engines = []
  vi.useRealTimers()
})

describe('sleep', () => {
  it('gets drowsy and then falls asleep when ignored, with its eyes closed', () => {
    const { engine } = makeEngine({ sleep: { drowsyAfterMs: 1000, sleepAfterMs: 2000 } })
    vi.advanceTimersByTime(1200)
    expect(engine.getFace().vigilance).toBe('drowsy')
    expect(engine.getFace().expression).toBe('sleepy')
    vi.advanceTimersByTime(1200)
    expect(engine.getFace().vigilance).toBe('asleep')
    expect(engine.getFace().blink).toBe(true)
  })

  it('never sleeps while working, nor when sleep is not allowed', () => {
    const working = makeEngine({ sleep: { drowsyAfterMs: 500, sleepAfterMs: 1000 } }, { working: true })
    const awake = makeEngine({ sleep: { drowsyAfterMs: 500, sleepAfterMs: 1000 } }, { allowSleep: false })
    vi.advanceTimersByTime(5000)
    expect(working.engine.getFace().vigilance).toBe('awake')
    expect(awake.engine.getFace().vigilance).toBe('awake')
  })

  it('wakes when the cursor comes within the wake radius, not before', () => {
    const { engine } = makeEngine({ sleep: { wakeRadius: 200 } })
    engine.attach(fakeElement())
    engine.react('sleep')
    expect(engine.getFace().vigilance).toBe('asleep')
    engine.feedCursor({ x: 50 + 320, y: 50 })
    expect(engine.getFace().vigilance).toBe('asleep')
    engine.feedCursor({ x: 50 + 120, y: 50 })
    expect(engine.getFace().vigilance).toBe('awake')
  })

  it('is startled awake by a poke', () => {
    const { engine, ids } = makeEngine({})
    engine.react('sleep')
    engine.simulate('poke')
    expect(engine.getFace().vigilance).toBe('awake')
    expect(ids()).toContain('startle')
  })

  it('plays sleeping habits only after the required time asleep', () => {
    const { engine, ids } = makeEngine({
      idle: { intervalMs: [100, 100], restWeight: 0 },
      habits: { snore: { label: 'Snores', weight: 10, when: ['asleep'], minStateMs: 3000, run: () => 200 } }
    })
    engine.react('sleep')
    vi.advanceTimersByTime(2500)
    expect(ids()).not.toContain('snore')
    vi.advanceTimersByTime(1000)
    expect(ids()).toContain('snore')
  })
})

describe('temper', () => {
  it('builds annoyance with every poke until the character is overwhelmed', () => {
    const { engine, ids } = makeEngine({ temper: { pokeAnnoyance: 0.3 } })
    engine.simulate('poke')
    engine.simulate('poke')
    engine.simulate('poke')
    expect(ids().filter((id) => id === 'poke')).toHaveLength(3)
    expect(engine.getMood().annoyance).toBeGreaterThan(0.85)
    engine.simulate('poke')
    expect(ids()).toContain('overwhelmed')
  })

  it('cools down over time', () => {
    const { engine } = makeEngine({ temper: { pokeAnnoyance: 0.4, halfLifeMs: 1000 } })
    engine.simulate('poke')
    const before = engine.getMood().annoyance
    vi.advanceTimersByTime(1000)
    expect(engine.getMood().annoyance).toBeCloseTo(before / 2, 2)
  })

  it('passes the combo count to the poke reaction', () => {
    const combos: number[] = []
    const { engine } = makeEngine({
      temper: { pokeAnnoyance: 0.01 },
      reactions: {
        poke: (ctx) => {
          combos.push(ctx.input.combo ?? 0)
          return 100
        }
      }
    })
    engine.simulate('poke')
    engine.simulate('poke')
    vi.advanceTimersByTime(3000)
    engine.simulate('poke')
    expect(combos).toEqual([1, 2, 1])
  })
})

describe('actions', () => {
  it('a reaction interrupts a habit and the habit timers never fire afterwards', () => {
    const { engine } = makeEngine({
      habits: {
        grump: {
          label: 'Grumps',
          weight: 0,
          run: (ctx) => {
            ctx.later(500, () => ctx.express('grumpy'))
            return 1000
          }
        }
      }
    })
    engine.play('grump')
    vi.advanceTimersByTime(100)
    engine.react('greet')
    vi.advanceTimersByTime(600)
    expect(engine.getFace().expression).toBe('happy')
    vi.advanceTimersByTime(1000)
    expect(engine.getFace().expression).toBe('normal')
  })

  it('scales every duration by the playback speed', () => {
    const habit = { label: 'Waits', weight: 0, run: () => 1000 }
    const fast = makeEngine({ habits: { wait: habit } }, { speed: 2 })
    const normal = makeEngine({ habits: { wait: habit } })
    fast.engine.play('wait')
    normal.engine.play('wait')
    vi.advanceTimersByTime(600)
    expect(fast.engine.getMood().doing).toBeNull()
    expect(normal.engine.getMood().doing).toBe('wait')
  })

  it('keeps travel within its strip and stops the gait on arrival', () => {
    const { engine } = makeEngine({
      locomotion: { gait: 'hop', pace: 1 },
      habits: { run: { label: 'Runs', weight: 0, run: (ctx) => ctx.walkTo(5) + 100 } }
    })
    engine.play('run')
    expect(engine.getFace().x).toBe(1)
    expect(engine.getFace().gait).toBe('hop')
    expect(engine.getFace().travelMs).toBe(1000)
    vi.advanceTimersByTime(1050)
    expect(engine.getFace().gait).toBeNull()
  })

  it('stays put when reduced motion is requested', () => {
    const { engine } = makeEngine(
      { habits: { run: { label: 'Runs', weight: 0, run: (ctx) => ctx.walkTo(1) + 100 } } },
      { reducedMotion: true }
    )
    engine.play('run')
    expect(engine.getFace().x).toBe(0)
  })
})

describe('host modes', () => {
  it('working shows the working expression and plays the done reaction at the end', () => {
    const { engine, ids } = makeEngine({ working: { expression: 'focused', doneExpression: 'proud' } })
    engine.setOptions({ working: true })
    expect(engine.getFace().working).toBe(true)
    expect(engine.getFace().expression).toBe('focused')
    expect(engine.getMood().doing).toBe('working')
    engine.setOptions({ working: false })
    expect(ids()).toContain('work-done')
    expect(engine.getFace().expression).toBe('proud')
    vi.advanceTimersByTime(1300)
    expect(engine.getFace().expression).toBe('normal')
  })

  it('speaking wakes the character up', () => {
    const { engine } = makeEngine({})
    engine.react('sleep')
    engine.setOptions({ speaking: true })
    expect(engine.getFace().vigilance).toBe('awake')
    expect(engine.getFace().speaking).toBe(true)
  })
})

describe('pointer', () => {
  it('detects a fast swipe past the character as a gust, with its direction', () => {
    const directions: number[] = []
    const { engine } = makeEngine({
      touch: { dashSpeed: 2 },
      reactions: {
        dash: (ctx) => {
          directions.push(ctx.input.direction ?? 0)
          return 100
        }
      }
    })
    engine.attach(fakeElement())
    engine.feedCursor({ x: 300, y: 50 })
    vi.advanceTimersByTime(16)
    engine.feedCursor({ x: 150, y: 50 })
    expect(directions).toEqual([-1])
  })

  it('follows the cursor with its eyes', () => {
    const { engine } = makeEngine({})
    engine.attach(fakeElement())
    engine.feedCursor({ x: 50 + 400, y: 50 })
    expect(engine.getFace().gaze.x).toBeCloseTo(1)
    expect(engine.getFace().gaze.y).toBeCloseTo(0)
  })
})

describe('lifecycle', () => {
  it('stop() halts every timer and nothing is emitted afterwards', () => {
    const { engine } = makeEngine({ idle: { intervalMs: [100, 200], restWeight: 0 }, basics: { glance: 1 } })
    const listener = vi.fn()
    engine.subscribe(listener)
    vi.advanceTimersByTime(1000)
    engine.stop()
    listener.mockClear()
    vi.advanceTimersByTime(60_000)
    expect(listener).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('can start again after stopping (React strict mode)', () => {
    const { engine, ids } = makeEngine({ sleep: { drowsyAfterMs: 500 } })
    engine.stop()
    engine.start()
    vi.advanceTimersByTime(1000)
    expect(ids()).toContain('drowse')
  })
})
