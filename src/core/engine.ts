import { BASIC_HABITS, DEFAULT_REACTIONS } from './defaults'
import { REACTIONS } from './personality'
import type {
  Action,
  ActionContext,
  ActionInput,
  Habit,
  InteractionId,
  Personality,
  ReactionId,
  ReactionKey,
  WalkOptions
} from './personality'
import { subscribePointer } from './pointer'
import type {
  ActivityEvent,
  ActivityKind,
  AvatarFace,
  CursorSource,
  Energy,
  Gaze,
  Mood,
  Vigilance
} from './types'

export interface AvatarEngineOptions {
  /** Playback speed (default 1, clamped to 0.2–4). Scales every timing, including how soon it gets sleepy. */
  speed?: number
  /** How restless the character is (default 'normal'). */
  energy?: Energy
  /** The assistant is thinking / processing. */
  working?: boolean
  /** The assistant is talking. */
  speaking?: boolean
  /** Spontaneous habits and falling asleep (default true). Blinking and gaze keep working when off. */
  autonomous?: boolean
  /** Reacts to hover, pokes, petting and gusts (default true). */
  interactive?: boolean
  /** Eyes follow the browser pointer (default true). Ignored when `onCursor` is given. */
  trackPointer?: boolean
  /** May fall asleep when ignored (default true). */
  allowSleep?: boolean
  /** Has room to walk beyond its own box (set by `<Avatar roam>`). */
  roam?: boolean
  /** Skip travel. Defaults to the user's `prefers-reduced-motion` setting. */
  reducedMotion?: boolean
  /** Custom cursor feed (e.g. a global cursor sent over Electron IPC). */
  onCursor?: CursorSource
  /** Called every time the character starts doing something. */
  onActivity?: (event: ActivityEvent) => void
}

type ResolvedOptions = Required<Omit<AvatarEngineOptions, 'reducedMotion' | 'onCursor' | 'onActivity'>> &
  Pick<AvatarEngineOptions, 'reducedMotion' | 'onCursor' | 'onActivity'>

type Timer = ReturnType<typeof setTimeout>

interface Lane {
  id: string
  kind: ActivityKind
  priority: number
  cancels: Set<() => void>
  cleanups: Array<() => void>
  holdsGaze: boolean
  done: boolean
}

/** Who may interrupt whom: an action only replaces one of equal or lower priority. */
const PRIORITY = { habit: 1, state: 2, interaction: 2, touch: 3, overwhelmed: 4, command: 5 } as const

const MAX_ACTION_MS = 60_000
const HEARTBEAT_MS = 400
const COMBO_WINDOW_MS = 1400
const APPROACH_GAP_MS = 4000
const INTERACTION_COOLDOWN_MS: Record<'hover' | 'approach' | 'dash' | 'pet', number> = {
  hover: 6000,
  approach: 9000,
  dash: 1800,
  pet: 2600
}

const ENERGY: Record<Energy, { idle: number; sleep: number }> = {
  calm: { idle: 1.5, sleep: 0.6 },
  normal: { idle: 1, sleep: 1 },
  lively: { idle: 0.65, sleep: 1.8 }
}

const LABELS: Record<string, string> = {
  hover: 'Noticed you',
  approach: 'Sees you coming',
  poke: 'Got poked',
  pet: 'Being petted',
  dash: 'Caught in a gust',
  overwhelmed: 'Had enough',
  drowse: 'Getting sleepy',
  'fall-asleep': 'Fell asleep',
  wake: 'Woke up',
  startle: 'Woke up startled',
  'work-start': 'Started working',
  working: 'Working',
  'work-done': 'Finished working',
  ...Object.fromEntries(REACTIONS.map((r) => [r.id, r.label]))
}

const AWAKE_ONLY: readonly Vigilance[] = ['awake']

const rand = (min: number, max: number) => min + Math.random() * (max - min)
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const range = (value: number | readonly [number, number] | undefined) =>
  value === undefined ? 0 : typeof value === 'number' ? value : rand(value[0], value[1])

export function clampSpeed(speed = 1): number {
  if (!Number.isFinite(speed) || speed <= 0) return 1
  return clamp(speed, 0.2, 4)
}

/** A valid face with sensible defaults, for fully controlled usage. */
export function createFace(overrides: Partial<AvatarFace> = {}): AvatarFace {
  return {
    gaze: { x: 0, y: 0 },
    blink: false,
    wink: null,
    expression: 'normal',
    motion: null,
    motionId: 0,
    activity: null,
    activityId: 0,
    vigilance: 'awake',
    working: false,
    speaking: false,
    x: 0,
    travelMs: 0,
    gait: null,
    facing: 1,
    mosquito: null,
    ...overrides
  }
}

function resolveOptions(options: AvatarEngineOptions): ResolvedOptions {
  return {
    speed: clampSpeed(options.speed ?? 1),
    energy: options.energy ?? 'normal',
    working: options.working ?? false,
    speaking: options.speaking ?? false,
    autonomous: options.autonomous ?? true,
    interactive: options.interactive ?? true,
    trackPointer: options.trackPointer ?? true,
    allowSleep: options.allowSleep ?? true,
    roam: options.roam ?? false,
    reducedMotion: options.reducedMotion,
    onCursor: options.onCursor,
    onActivity: options.onActivity
  }
}

function buildHabits(personality: Personality): Record<string, Habit> {
  const habits: Record<string, Habit> = {}
  for (const [id, weight] of Object.entries(personality.basics ?? {})) {
    const basic = BASIC_HABITS[id as keyof typeof BASIC_HABITS]
    if (basic && weight !== undefined) habits[id] = { ...basic, weight }
  }
  return { ...habits, ...personality.habits }
}

function sameGaze(a: Gaze | null, b: Gaze | null): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return Math.abs(a.x - b.x) < 0.001 && Math.abs(a.y - b.y) < 0.001
}

/**
 * Framework-agnostic brain of a character: it owns the face, the mood (boredom, annoyance,
 * excitement, sleep), the habit scheduler and the pointer/host inputs. React and any other
 * renderer subscribe to it and draw `getFace()`.
 */
export class AvatarEngine {
  readonly personality: Personality
  /** Built-in plus character-specific habits, by id. */
  readonly habits: Readonly<Record<string, Habit>>

  private face: AvatarFace
  private opts: ResolvedOptions
  private readonly listeners = new Set<() => void>()
  private readonly engineTimers = new Set<Timer>()
  private lane: Lane | null = null
  private running = false
  private active = false
  private inView = true
  private pageVisible = true
  private inactiveSince = 0
  private element: HTMLElement | null = null
  private detachElement: (() => void) | null = null
  private stopCursor: (() => void) | null = null
  private stopPage: (() => void) | null = null
  private idleTimer: Timer | null = null
  private motionQuery: MediaQueryList | null = null

  private lastAttention = Date.now()
  private vigilanceSince = Date.now()
  private lastCursor: { x: number; y: number; t: number } | null = null
  private cursorNear = false
  private lastNearAt = -Infinity
  private lastFollowAt = -Infinity
  private hovered = false
  private stroke = 0
  private strokeFrom: { x: number; y: number } | null = null
  private annoyance = 0
  private annoyanceAt = 0
  private excitement = 0
  private excitementAt = 0
  private pokes: number[] = []
  private readonly cooldowns = new Map<string, number>()

  constructor(personality: Personality, options: AvatarEngineOptions = {}) {
    this.personality = personality
    this.habits = buildHabits(personality)
    this.opts = resolveOptions(options)
    this.face = createFace({
      expression: this.opts.working ? this.workExpression() : (personality.defaultExpression ?? 'normal'),
      activity: this.opts.working ? (personality.working?.activity ?? null) : null,
      working: this.opts.working,
      speaking: this.opts.speaking
    })
  }

  // ---------------------------------------------------------------- public API

  getFace = (): AvatarFace => this.face

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getMood = (): Mood => {
    const t = Date.now()
    const busy = this.face.working || this.face.speaking
    const sleepAfter = (this.personality.sleep?.sleepAfterMs ?? 55_000) * ENERGY[this.opts.energy].sleep
    const idle = (t - this.lastAttention) * this.opts.speed
    return {
      vigilance: this.face.vigilance,
      boredom: busy ? 0 : clamp(idle / sleepAfter, 0, 1),
      annoyance: clamp(this.currentAnnoyance(t), 0, 1),
      excitement: clamp(this.currentExcitement(t), 0, 1),
      doing: this.lane && !this.lane.done ? this.lane.id : null
    }
  }

  /** Starts the timers and the pointer feed. Safe to call again after `stop()`. */
  start(): void {
    if (this.running) return
    this.running = true
    this.lastAttention = Date.now()
    for (const [id, habit] of Object.entries(this.habits)) {
      if (habit.initialDelayMs !== undefined && !this.cooldowns.has(id)) {
        this.cooldowns.set(id, Date.now() + this.scaled(range(habit.initialDelayMs)))
      }
    }
    this.watchPage()
    this.subscribeCursor()
    this.scheduleBlink()
    this.rawTimer(HEARTBEAT_MS, this.heartbeat)
    this.refreshActive()
  }

  /** Stops every timer and listener; the face stays as it is. */
  stop(): void {
    if (!this.running) return
    this.running = false
    this.endLane()
    this.engineTimers.forEach((timer) => clearTimeout(timer))
    this.engineTimers.clear()
    this.idleTimer = null
    this.stopCursor?.()
    this.stopCursor = null
    this.stopPage?.()
    this.stopPage = null
    this.active = false
  }

  /** Alias of `stop()` for imperative users. */
  destroy(): void {
    this.stop()
    this.attach(null)
    this.listeners.clear()
  }

  setOptions(next: AvatarEngineOptions): void {
    const prev = this.opts
    this.opts = resolveOptions({ ...prev, ...next })
    if (prev.onCursor !== this.opts.onCursor || prev.trackPointer !== this.opts.trackPointer) this.subscribeCursor()
    if (prev.working !== this.opts.working) this.onWorkingChange(this.opts.working)
    if (prev.speaking !== this.opts.speaking) this.onSpeakingChange(this.opts.speaking)
    if ((!this.opts.allowSleep && prev.allowSleep) || (!this.opts.autonomous && prev.autonomous)) {
      if (this.face.vigilance !== 'awake') this.wakeUp('gentle', PRIORITY.command)
    }
    if (this.opts.autonomous && !prev.autonomous) this.scheduleIdle()
  }

  /** Element the character is drawn in: pointer interactions and visibility are read from it. */
  attach = (element: HTMLElement | null): void => {
    if (element === this.element) return
    this.detachElement?.()
    this.detachElement = null
    this.element = element
    if (!element) return

    const enter = (event: PointerEvent) => {
      this.strokeFrom = { x: event.clientX, y: event.clientY }
      this.pointerEnter()
    }
    const leave = () => this.pointerLeave()
    const down = (event: PointerEvent) => {
      if (event.button <= 0) this.poke()
    }
    const move = (event: PointerEvent) => {
      if (!this.opts.interactive || !this.hovered) return
      const from = this.strokeFrom
      this.strokeFrom = { x: event.clientX, y: event.clientY }
      if (!from) return
      this.stroke += Math.hypot(event.clientX - from.x, event.clientY - from.y)
      if (this.stroke >= (this.personality.touch?.petDistance ?? 260)) {
        this.stroke = 0
        this.pet()
      }
    }
    element.addEventListener('pointerenter', enter)
    element.addEventListener('pointerleave', leave)
    element.addEventListener('pointerdown', down)
    element.addEventListener('pointermove', move)

    let observer: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver((entries) => {
        this.inView = entries.some((entry) => entry.isIntersecting)
        this.refreshActive()
      })
      observer.observe(element)
    }

    this.detachElement = () => {
      element.removeEventListener('pointerenter', enter)
      element.removeEventListener('pointerleave', leave)
      element.removeEventListener('pointerdown', down)
      element.removeEventListener('pointermove', move)
      observer?.disconnect()
      this.inView = true
      this.hovered = false
    }
  }

  /** Plays a universal reaction. */
  react = (id: ReactionId): void => {
    if (!this.running) return
    this.attend()
    switch (id) {
      case 'blink':
        this.blinkNow(false)
        return
      case 'sleep':
        if (this.face.vigilance !== 'asleep') this.enterVigilance('asleep', PRIORITY.command)
        return
      case 'wake':
        if (this.face.vigilance !== 'awake') this.wakeUp('gentle', PRIORITY.command)
        else this.blinkNow(true)
        return
      case 'signature':
        if (this.personality.signature) this.play(this.personality.signature)
        return
    }
    if (this.face.vigilance !== 'awake') this.wakeSilently()
    const action = this.reaction(id)
    if (action) this.startAction('reaction', id, LABELS[id] ?? id, PRIORITY.command, action)
  }

  /** Plays one of the character's habits on demand (falling asleep first if it is a sleeping habit). */
  play = (habitId: string): void => {
    this.playHabit(habitId, PRIORITY.command)
  }

  /** Fakes an interaction, as if the person had done it with the pointer. */
  simulate = (interaction: InteractionId): void => {
    if (!this.running) return
    switch (interaction) {
      case 'poke':
        this.poke()
        return
      case 'pet':
        this.pet(true)
        return
      case 'approach':
        this.approach(true)
        return
      case 'dash':
        this.dash(Math.random() < 0.5 ? -1 : 1, true)
        return
    }
  }

  /** Feeds a cursor position in viewport pixels (used by the shared pointer feed and by `onCursor`). */
  feedCursor = (point: { x: number; y: number }): void => {
    if (!this.active) return
    const t = Date.now()
    const prev = this.lastCursor
    this.lastCursor = { x: point.x, y: point.y, t }
    if (prev && Math.abs(prev.x - point.x) + Math.abs(prev.y - point.y) < 2) return
    const geo = this.measure(point)
    if (!geo) return

    const attentionRadius = this.personality.gaze?.attentionRadius ?? 240
    if (prev && this.opts.interactive && t > prev.t) {
      const velocity = Math.hypot(point.x - prev.x, point.y - prev.y) / (t - prev.t)
      if (velocity > (this.personality.touch?.dashSpeed ?? 2.4) && geo.dist < attentionRadius * 1.4) {
        this.dash(point.x >= prev.x ? 1 : -1)
      }
    }

    const near = geo.dist <= attentionRadius
    const vigilance = this.face.vigilance
    if (near) {
      if (!this.cursorNear && t - this.lastNearAt > APPROACH_GAP_MS && vigilance === 'awake') this.approach()
      this.cursorNear = true
      this.lastNearAt = t
    } else {
      this.cursorNear = false
    }

    if (vigilance === 'asleep') {
      if (geo.dist <= (this.personality.sleep?.wakeRadius ?? 200)) {
        this.attend()
        this.wakeUp('gentle', PRIORITY.state)
      }
      return
    }
    if (near) {
      this.attend()
      if (vigilance === 'drowsy') this.wakeUp('gentle', PRIORITY.state)
    }
    if (this.hovered || geo.dist <= (this.personality.gaze?.followRadius ?? 650)) {
      this.lastFollowAt = t
      this.follow(geo)
    }
  }

  // ---------------------------------------------------------------- interactions

  private pointerEnter() {
    if (!this.opts.interactive) return
    this.hovered = true
    this.stroke = 0
    this.attend()
    if (this.face.vigilance !== 'awake') {
      this.wakeUp('gentle', PRIORITY.state)
      return
    }
    this.interaction('hover')
  }

  private pointerLeave() {
    this.hovered = false
    this.stroke = 0
    this.strokeFrom = null
  }

  private poke() {
    if (!this.running || !this.opts.interactive) return
    const t = Date.now()
    this.attend()
    this.bumpExcitement(0.25)
    if (this.face.vigilance !== 'awake') {
      this.wakeUp('startle', PRIORITY.touch)
      return
    }
    const windowMs = this.scaled(COMBO_WINDOW_MS)
    this.pokes = this.pokes.filter((at) => t - at < windowMs)
    this.pokes.push(t)
    this.annoyance = this.currentAnnoyance(t) + (this.personality.temper?.pokeAnnoyance ?? 0.22)
    this.annoyanceAt = t
    if (this.annoyance >= 1) {
      this.annoyance = 0.35
      this.pokes = []
      const action = this.reaction('overwhelmed')
      if (action) this.startAction('interaction', 'overwhelmed', LABELS.overwhelmed, PRIORITY.overwhelmed, action)
      return
    }
    const action = this.reaction('poke')
    if (action) {
      this.startAction('interaction', 'poke', LABELS.poke, PRIORITY.touch, action, {
        combo: this.pokes.length,
        direction: this.cursorSide() === -1 ? -1 : 1
      })
    }
  }

  private pet(forced = false) {
    if (!this.running || (!this.opts.interactive && !forced)) return
    this.attend()
    this.bumpExcitement(0.2)
    if (this.face.vigilance !== 'awake') {
      this.wakeUp('gentle', PRIORITY.state)
      return
    }
    this.interaction('pet', {}, forced)
  }

  private approach(forced = false) {
    this.attend()
    this.bumpExcitement(0.12)
    if (this.face.vigilance !== 'awake') {
      this.wakeUp('gentle', forced ? PRIORITY.command : PRIORITY.state)
      return
    }
    const side = this.cursorSide()
    this.interaction('approach', side ? { direction: side } : {}, forced)
  }

  private dash(direction: -1 | 1, forced = false) {
    if (this.face.vigilance === 'asleep' && !forced) return
    if (this.face.vigilance !== 'awake') this.wakeSilently()
    this.attend()
    this.interaction('dash', { direction }, forced)
  }

  private interaction(key: 'hover' | 'approach' | 'dash' | 'pet', input: ActionInput = {}, forced = false) {
    const t = Date.now()
    if (!forced && t < (this.cooldowns.get(key) ?? 0)) return
    const action = this.reaction(key)
    if (!action) return
    const priority = forced ? PRIORITY.command : PRIORITY.interaction
    if (this.startAction('interaction', key, LABELS[key], priority, action, input)) {
      this.cooldowns.set(key, t + this.scaled(INTERACTION_COOLDOWN_MS[key]))
    }
  }

  // ---------------------------------------------------------------- host modes

  private onWorkingChange(on: boolean) {
    this.attend()
    if (on) {
      this.patch({ working: true })
      this.wakeSilently()
      const start = this.reaction('work-start')
      if (start) this.startAction('mode', 'work-start', LABELS['work-start'], PRIORITY.command, start)
      else this.startWorkingLoop()
      return
    }
    this.patch({ working: false })
    const profile = this.personality.working ?? {}
    const done: Action =
      this.reaction('work-done') ??
      ((ctx) => {
        ctx.express(profile.doneExpression ?? 'happy')
        ctx.move(profile.doneMotion ?? 'boing')
        ctx.look({ x: 0, y: 0.12 })
        return 1200
      })
    if (!this.startAction('mode', 'work-done', LABELS['work-done'], PRIORITY.command, done)) this.restoreBaseline()
  }

  private onSpeakingChange(on: boolean) {
    this.patch({ speaking: on })
    this.attend()
    if (on) {
      this.wakeSilently()
      if (this.lane?.kind === 'habit') {
        this.endLane()
        this.patch({ gaze: this.cursorGaze() ?? { x: 0, y: 0.1 } })
      }
    } else if (!this.lane) {
      this.scheduleIdle()
    }
  }

  private startWorkingLoop() {
    if (!this.face.working) return
    const profile = this.personality.working ?? {}
    const gazes = profile.gazes ?? [
      { x: -0.75, y: -0.65 },
      { x: 0.75, y: -0.65 },
      { x: -0.35, y: -0.85 },
      { x: 0.5, y: 0.2 },
      { x: -0.65, y: 0.1 },
      { x: 0.2, y: -0.75 }
    ]
    const [min, max] = profile.stepMs ?? [480, 1050]
    const blinkChance = profile.blinkChance ?? 0.18
    this.startAction('mode', 'working', LABELS.working, PRIORITY.habit, (ctx) => {
      ctx.express(this.workExpression())
      if (ctx.face.activity !== (profile.activity ?? null)) ctx.activity(profile.activity ?? null)
      const step = () =>
        ctx.later(ctx.random(min, max), () => {
          ctx.look(ctx.pick(gazes))
          if (ctx.chance(blinkChance)) ctx.blink()
          step()
        })
      step()
    })
  }

  // ---------------------------------------------------------------- vigilance

  private enterVigilance(next: 'drowsy' | 'asleep', priority: number) {
    if (!this.canStart(priority)) return
    if (next === 'asleep') {
      const sleepAfter = (this.personality.sleep?.sleepAfterMs ?? 55_000) * ENERGY[this.opts.energy].sleep
      this.lastAttention = Math.min(this.lastAttention, Date.now() - this.scaled(sleepAfter))
    }
    this.patch({ vigilance: next, blink: next === 'asleep', gaze: { x: 0, y: next === 'asleep' ? 0.4 : 0.3 } })
    const key = next === 'drowsy' ? 'drowse' : 'fall-asleep'
    const action = this.reaction(key)
    if (action) {
      this.startAction('state', key, LABELS[key], priority, action)
    } else {
      this.endLane()
      this.restoreBaseline()
      this.emit('state', key, LABELS[key])
      this.afterLane()
    }
  }

  private wakeUp(cause: 'gentle' | 'startle', priority: number) {
    if (this.face.vigilance === 'awake' || !this.canStart(priority)) return
    this.lastAttention = Date.now()
    this.patch({ vigilance: 'awake', blink: false })
    const key = cause === 'startle' ? 'startle' : 'wake'
    const action = this.reaction(key)
    if (action) {
      this.startAction('state', key, LABELS[key], priority, action)
    } else {
      this.endLane()
      this.restoreBaseline()
      this.emit('state', key, LABELS[key])
      this.afterLane()
    }
  }

  /** Wakes without any reaction (used before commands and host modes). */
  private wakeSilently() {
    this.lastAttention = Date.now()
    if (this.face.vigilance === 'awake') return
    this.patch({ vigilance: 'awake', blink: false })
    if (this.lane?.kind === 'habit' || this.lane?.kind === 'state') this.endLane()
    else if (!this.lane) this.restoreBaseline()
  }

  private heartbeat = () => {
    this.rawTimer(HEARTBEAT_MS, this.heartbeat)
    if (!this.active) return
    const t = Date.now()
    if (this.face.working || this.face.speaking || this.hovered) {
      this.lastAttention = t
      return
    }
    if (!this.opts.autonomous || !this.opts.allowSleep || this.lane) return
    const idle = (t - this.lastAttention) * this.opts.speed
    const factor = ENERGY[this.opts.energy].sleep
    const sleep = this.personality.sleep ?? {}
    if (this.face.vigilance === 'awake' && idle >= (sleep.drowsyAfterMs ?? 30_000) * factor) {
      this.enterVigilance('drowsy', PRIORITY.state)
    } else if (this.face.vigilance === 'drowsy' && idle >= (sleep.sleepAfterMs ?? 55_000) * factor) {
      this.enterVigilance('asleep', PRIORITY.state)
    }
  }

  // ---------------------------------------------------------------- habits & actions

  private playHabit(habitId: string, priority: number) {
    const habit = this.habits[habitId]
    if (!habit || !this.running || !this.canStart(priority)) return
    const allowed = habit.when ?? AWAKE_ONLY
    if (!allowed.includes(this.face.vigilance)) {
      const target = allowed[0]
      if (target === 'awake') {
        this.wakeSilently()
      } else {
        this.patch({ vigilance: target, blink: target === 'asleep' })
        if (target === 'asleep') {
          const sleepAfter = (this.personality.sleep?.sleepAfterMs ?? 55_000) * ENERGY[this.opts.energy].sleep
          this.lastAttention = Date.now() - this.scaled(sleepAfter)
        }
      }
    } else if (this.face.vigilance === 'awake') {
      this.attend()
    }
    if (this.startAction('habit', habitId, habit.label, priority, habit.run)) {
      this.cooldowns.set(habitId, Date.now() + this.scaled(range(habit.cooldownMs)))
    }
  }

  private scheduleIdle() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer)
      this.engineTimers.delete(this.idleTimer)
      this.idleTimer = null
    }
    if (!this.running) return
    const [min, max] = this.personality.idle?.intervalMs ?? [1600, 5400]
    const factor = ENERGY[this.opts.energy].idle / (1 + this.currentExcitement(Date.now()))
    this.idleTimer = this.timer(rand(min, max) * factor, () => {
      this.idleTimer = null
      this.idleTick()
      this.scheduleIdle()
    })
  }

  private idleTick() {
    if (!this.active || !this.opts.autonomous || this.lane || this.hovered) return
    if (this.face.working || this.face.speaking) return
    const id = this.pickHabit()
    if (!id) return
    const habit = this.habits[id]
    if (this.startAction('habit', id, habit.label, PRIORITY.habit, habit.run)) {
      this.cooldowns.set(id, Date.now() + this.scaled(range(habit.cooldownMs)))
    }
  }

  private pickHabit(): string | null {
    const t = Date.now()
    const following = t - this.lastFollowAt < (this.personality.gaze?.memoryMs ?? 2200) / this.opts.speed
    const candidates = Object.entries(this.habits).filter(
      ([id, habit]) =>
        habit.weight > 0 &&
        (habit.when ?? AWAKE_ONLY).includes(this.face.vigilance) &&
        (this.cooldowns.get(id) ?? 0) <= t &&
        t - this.vigilanceSince >= this.scaled(habit.minStateMs ?? 0) &&
        !(habit.quietOnly && following)
    )
    const rest = this.personality.idle?.restWeight ?? 10
    const total = candidates.reduce((sum, [, habit]) => sum + habit.weight, rest)
    let roll = Math.random() * total
    for (const [id, habit] of candidates) {
      roll -= habit.weight
      if (roll < 0) return id
    }
    return null
  }

  private reaction(key: ReactionKey): Action | undefined {
    return this.personality.reactions?.[key] ?? DEFAULT_REACTIONS[key]
  }

  private canStart(priority: number) {
    return !this.lane || this.lane.done || this.lane.priority <= priority
  }

  private startAction(
    kind: ActivityKind,
    id: string,
    label: string,
    priority: number,
    action: Action,
    input: ActionInput = {}
  ): boolean {
    if (!this.running || !this.canStart(priority)) return false
    this.endLane()
    const lane: Lane = { id, kind, priority, cancels: new Set(), cleanups: [], holdsGaze: false, done: false }
    this.lane = lane
    this.emit(kind, id, label)
    let result: number | void
    try {
      result = action(this.context(lane, input))
    } catch (error) {
      this.finishLane(lane)
      throw error
    }
    if (!lane.done) {
      const ms = typeof result === 'number' ? Math.max(0, result) : MAX_ACTION_MS
      this.laneTimer(lane, ms, () => this.finishLane(lane))
    }
    return true
  }

  private finishLane(lane: Lane) {
    if (lane.done) return
    if (this.lane === lane) {
      this.endLane()
      this.afterLane()
    } else {
      this.disposeLane(lane)
    }
  }

  /** Interrupts the current action and puts the face back to its resting state. */
  private endLane() {
    const lane = this.lane
    if (!lane) return
    this.lane = null
    this.disposeLane(lane)
    this.restoreBaseline()
  }

  private disposeLane(lane: Lane) {
    lane.done = true
    lane.cancels.forEach((cancel) => cancel())
    lane.cancels.clear()
    const cleanups = lane.cleanups.splice(0)
    cleanups.forEach((cleanup) => cleanup())
  }

  private afterLane() {
    if (!this.running || !this.active) return
    if (this.face.working) this.startWorkingLoop()
    else this.scheduleIdle()
  }

  private restoreBaseline() {
    const vigilance = this.face.vigilance
    const working = this.face.working
    const sleep = this.personality.sleep ?? {}
    const expression = working
      ? this.workExpression()
      : vigilance === 'awake'
        ? (this.personality.defaultExpression ?? 'normal')
        : 'sleepy'
    const activity = working
      ? (this.personality.working?.activity ?? null)
      : vigilance === 'drowsy'
        ? (sleep.drowsyActivity ?? null)
        : vigilance === 'asleep'
          ? (sleep.asleepActivity ?? null)
          : null
    this.patch({
      expression,
      motion: null,
      wink: null,
      mosquito: null,
      gait: null,
      blink: vigilance === 'asleep',
      ...(activity !== this.face.activity ? { activity, activityId: this.face.activityId + 1 } : {})
    })
  }

  private workExpression() {
    return this.personality.working?.expression ?? 'focused'
  }

  private context(lane: Lane, input: ActionInput): ActionContext {
    const engine = this
    const walkTo = (target: number, options: WalkOptions = {}, onArrive?: () => void): number => {
      const x = clamp(target, -1, 1)
      const from = engine.face.x
      const dist = Math.abs(x - from)
      if (engine.reducedMotion() || dist < 0.02) {
        if (onArrive) engine.laneTimer(lane, 0, onArrive)
        return 0
      }
      const pace = options.pace ?? engine.personality.locomotion?.pace ?? 0.8
      const ms = Math.max(options.minMs ?? 320, (dist / pace) * 1000)
      engine.patch({
        x,
        travelMs: Math.round(ms / engine.opts.speed),
        gait: options.gait ?? engine.personality.locomotion?.gait ?? 'walk',
        facing: x > from ? 1 : -1
      })
      engine.laneTimer(lane, ms, () => {
        engine.patch({ gait: null })
        onArrive?.()
      })
      return ms
    }

    return {
      speed: this.opts.speed,
      input,
      roaming: this.opts.roam,
      reducedMotion: this.reducedMotion(),
      get face() {
        return engine.face
      },
      get mood() {
        return engine.getMood()
      },
      patch: (p) => engine.patch(p),
      express: (expression) => engine.patch({ expression }),
      move: (motion) =>
        engine.patch({ motion, motionId: motion ? engine.face.motionId + 1 : engine.face.motionId }),
      activity: (name) => engine.patch({ activity: name, activityId: engine.face.activityId + 1 }),
      look: (gaze, hold = true) => {
        if (hold) lane.holdsGaze = true
        engine.patch({ gaze: { x: clamp(gaze.x, -1, 1), y: clamp(gaze.y, -1, 1) } })
      },
      releaseGaze: () => {
        lane.holdsGaze = false
      },
      blink: (double = false) => engine.blinkNow(double),
      wink: (side = Math.random() < 0.5 ? 'right' : 'left', ms = 480) => {
        engine.patch({ wink: side })
        engine.laneTimer(lane, ms, () => engine.patch({ wink: null }))
      },
      later: (ms, fn) => engine.laneTimer(lane, ms, fn),
      frame: (fn) => engine.laneFrame(lane, fn),
      onCleanup: (fn) => {
        if (lane.done) fn()
        else lane.cleanups.push(fn)
      },
      finish: () => engine.finishLane(lane),
      walkTo,
      wander: (options, onArrive) => {
        let x = rand(-1, 1)
        for (let i = 0; i < 6 && Math.abs(x - engine.face.x) < 0.35; i++) x = rand(-1, 1)
        return walkTo(x, options, onArrive)
      },
      cursorGaze: () => engine.cursorGaze(),
      cursorSide: () => engine.cursorSide(),
      wake: () => {
        engine.lastAttention = Date.now()
        if (engine.face.vigilance !== 'awake') engine.patch({ vigilance: 'awake', blink: false })
      },
      tire: (ms) => {
        engine.lastAttention -= ms / engine.opts.speed
      },
      play: (habitId) => engine.playHabit(habitId, lane.priority),
      random: rand,
      chance: (probability) => Math.random() < probability,
      pick: (items) => items[Math.floor(Math.random() * items.length)]
    }
  }

  // ---------------------------------------------------------------- gaze

  private measure(point: { x: number; y: number }) {
    const element = this.element
    if (!element) return null
    const body = element.querySelector<HTMLElement>('[data-ag-body]') ?? element
    const rect = body.getBoundingClientRect()
    const dx = point.x - (rect.left + rect.width / 2)
    const dy = point.y - (rect.top + rect.height / 2)
    return { dx, dy, dist: Math.hypot(dx, dy) }
  }

  private gazeFrom(geo: { dx: number; dy: number; dist: number }): Gaze {
    if (geo.dist < 1) return { x: 0, y: 0 }
    const strength = Math.min(1, geo.dist / 160)
    return { x: (geo.dx / geo.dist) * strength, y: (geo.dy / geo.dist) * strength }
  }

  private follow(geo: { dx: number; dy: number; dist: number }) {
    if (this.lane?.holdsGaze || this.face.vigilance === 'asleep') return
    const gaze = this.gazeFrom(geo)
    this.patch({
      gaze: this.face.vigilance === 'drowsy' ? { x: gaze.x * 0.5, y: clamp(gaze.y * 0.5 + 0.3, -1, 1) } : gaze
    })
  }

  private cursorGaze(): Gaze | null {
    const geo = this.lastCursor && this.measure(this.lastCursor)
    return geo ? this.gazeFrom(geo) : null
  }

  private cursorSide(): -1 | 0 | 1 {
    const geo = this.lastCursor && this.measure(this.lastCursor)
    if (!geo || Math.abs(geo.dx) < 4) return 0
    return geo.dx < 0 ? -1 : 1
  }

  // ---------------------------------------------------------------- blinking

  private scheduleBlink() {
    const [min, max] = this.personality.blink?.intervalMs ?? [1800, 6200]
    const drowsy = this.face.vigilance === 'drowsy'
    this.timer(rand(min, max) * (drowsy ? 1.5 : 1), () => {
      if (this.active && this.face.vigilance !== 'asleep' && !this.face.blink) {
        this.blinkNow(Math.random() < (this.personality.blink?.doubleChance ?? 0.15))
      }
      this.scheduleBlink()
    })
  }

  private blinkNow(double: boolean) {
    if (this.face.vigilance === 'asleep') return
    const slow = this.face.vigilance === 'drowsy' ? 2.2 : 1
    const closed = rand(105, 160) * slow
    const open = () => {
      if (this.face.vigilance !== 'asleep') this.patch({ blink: false })
    }
    this.patch({ blink: true })
    this.timer(closed, open)
    if (double) {
      const gap = closed + rand(130, 210)
      this.timer(gap, () => {
        if (this.face.vigilance !== 'asleep') this.patch({ blink: true })
      })
      this.timer(gap + rand(105, 160) * slow, open)
    }
  }

  // ---------------------------------------------------------------- mood

  private attend() {
    this.lastAttention = Date.now()
  }

  private currentAnnoyance(t: number) {
    const halfLife = this.scaled(this.personality.temper?.halfLifeMs ?? 3000)
    return this.annoyance * Math.pow(0.5, (t - this.annoyanceAt) / halfLife)
  }

  private currentExcitement(t: number) {
    return this.excitement * Math.pow(0.5, (t - this.excitementAt) / this.scaled(6000))
  }

  private bumpExcitement(amount: number) {
    const t = Date.now()
    this.excitement = Math.min(1, this.currentExcitement(t) + amount)
    this.excitementAt = t
  }

  // ---------------------------------------------------------------- plumbing

  private patch(p: Partial<AvatarFace>) {
    let changed = false
    for (const key of Object.keys(p) as (keyof AvatarFace)[]) {
      const next = p[key]
      const prev = this.face[key]
      if (key === 'gaze' || key === 'mosquito') {
        if (key === 'mosquito' ? next !== prev : !sameGaze(prev as Gaze, next as Gaze)) changed = true
      } else if (prev !== next) {
        changed = true
      }
      if (changed) break
    }
    if (!changed) return
    if (p.vigilance !== undefined && p.vigilance !== this.face.vigilance) this.vigilanceSince = Date.now()
    this.face = { ...this.face, ...p }
    this.listeners.forEach((listener) => listener())
  }

  private emit(kind: ActivityKind, id: string, label: string) {
    this.opts.onActivity?.({ kind, id, label, at: Date.now() })
  }

  private scaled(ms: number) {
    return ms / this.opts.speed
  }

  private reducedMotion() {
    return this.opts.reducedMotion ?? this.motionQuery?.matches ?? false
  }

  /** Engine-level timer, `ms` at speed 1. */
  private timer(ms: number, fn: () => void): Timer {
    return this.rawTimer(this.scaled(ms), fn)
  }

  /** Engine-level timer in real milliseconds. */
  private rawTimer(ms: number, fn: () => void): Timer {
    const timer = setTimeout(() => {
      this.engineTimers.delete(timer)
      if (this.running) fn()
    }, ms)
    this.engineTimers.add(timer)
    return timer
  }

  private laneTimer(lane: Lane, ms: number, fn: () => void) {
    if (lane.done) return
    const timer = setTimeout(() => {
      lane.cancels.delete(cancel)
      if (!lane.done) fn()
    }, this.scaled(ms))
    const cancel = () => clearTimeout(timer)
    lane.cancels.add(cancel)
  }

  private laneFrame(lane: Lane, fn: (dt: number) => boolean | void) {
    if (lane.done) return
    const request: (cb: () => void) => unknown =
      typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (cb) => setTimeout(cb, 16)
    const cancelRequest = (handle: unknown) =>
      typeof cancelAnimationFrame === 'function' && typeof handle === 'number'
        ? cancelAnimationFrame(handle)
        : clearTimeout(handle as Timer)
    let last = Date.now()
    let handle: unknown
    const cancel = () => cancelRequest(handle)
    const tick = () => {
      if (lane.done) return
      const t = Date.now()
      const dt = (Math.min(48, Math.max(1, t - last)) / 16.7) * this.opts.speed
      last = t
      if (fn(dt) === false) {
        lane.cancels.delete(cancel)
        return
      }
      handle = request(tick)
    }
    handle = request(tick)
    lane.cancels.add(cancel)
  }

  private subscribeCursor() {
    this.stopCursor?.()
    this.stopCursor = null
    if (!this.running) return
    if (this.opts.onCursor) this.stopCursor = this.opts.onCursor(this.feedCursor)
    else if (this.opts.trackPointer) this.stopCursor = subscribePointer(this.feedCursor)
  }

  private watchPage() {
    if (typeof document === 'undefined') return
    const onVisibility = () => {
      this.pageVisible = document.visibilityState !== 'hidden'
      this.refreshActive()
    }
    document.addEventListener('visibilitychange', onVisibility)
    this.pageVisible = document.visibilityState !== 'hidden'
    if (typeof matchMedia === 'function') this.motionQuery = matchMedia('(prefers-reduced-motion: reduce)')
    this.stopPage = () => document.removeEventListener('visibilitychange', onVisibility)
  }

  /** Pauses the character while it is off-screen or the tab is hidden (idle time does not count). */
  private refreshActive() {
    const active = this.running && this.inView && this.pageVisible
    if (active === this.active) return
    this.active = active
    const t = Date.now()
    if (!active) {
      this.inactiveSince = t
      if (this.lane && this.lane.kind !== 'mode') this.endLane()
      return
    }
    if (this.inactiveSince) this.lastAttention += t - this.inactiveSince
    this.inactiveSince = 0
    if (!this.lane) this.afterLane()
  }
}
