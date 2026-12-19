import type { AvatarFace, Expression, Gait, Gaze, Motion, Mood, Vigilance } from './types'

/** Reactions any host app can trigger with `react(id)`. */
export const REACTIONS = [
  { id: 'blink', label: 'Blink' },
  { id: 'wink', label: 'Wink' },
  { id: 'look-left', label: 'Look left' },
  { id: 'look-center', label: 'Look center' },
  { id: 'look-right', label: 'Look right' },
  { id: 'look-down', label: 'Look down' },
  { id: 'greet', label: 'Greet' },
  { id: 'alert', label: 'Alert' },
  { id: 'think', label: 'Think' },
  { id: 'celebrate', label: 'Celebrate' },
  { id: 'sleep', label: 'Fall asleep' },
  { id: 'wake', label: 'Wake up' },
  { id: 'signature', label: 'Signature move' }
] as const

export type ReactionId = (typeof REACTIONS)[number]['id']

/** Things people do to the character. The engine detects them from the pointer; `simulate()` fakes them. */
export const INTERACTIONS = [
  { id: 'poke', label: 'Poke', hint: 'Click or tap it' },
  { id: 'pet', label: 'Pet', hint: 'Stroke it with the cursor' },
  { id: 'approach', label: 'Approach', hint: 'Bring the cursor close' },
  { id: 'dash', label: 'Gust', hint: 'Swipe the cursor fast past it' }
] as const

export type InteractionId = (typeof INTERACTIONS)[number]['id']

/**
 * Everything a personality can customise:
 * - public reactions (`greet`, `celebrate`…),
 * - interactions (`poke`, `pet`, `approach`, `dash`) plus `hover` and `overwhelmed` (poked too much),
 * - state changes (`drowse`, `fall-asleep`, `wake`, `startle` = woken up by a poke, `work-start`, `work-done`).
 */
export type ReactionKey =
  | Exclude<ReactionId, 'signature' | 'sleep'>
  | InteractionId
  | 'hover'
  | 'overwhelmed'
  | 'drowse'
  | 'fall-asleep'
  | 'startle'
  | 'work-start'
  | 'work-done'

export function isReactionId(value: unknown): value is ReactionId {
  return typeof value === 'string' && REACTIONS.some((r) => r.id === value)
}

/** What triggered the current action (poke combo count, gust direction…). */
export interface ActionInput {
  /** Pokes in a row (1 = single poke). */
  combo?: number
  /** Horizontal direction of a gust or of the cursor (-1 = left, 1 = right). */
  direction?: -1 | 1
}

export interface WalkOptions {
  gait?: Gait
  /** Normalized travel per second; defaults to the personality's locomotion pace. */
  pace?: number
  /** Minimum duration in ms (at speed 1). */
  minMs?: number
}

/**
 * Toolkit handed to every habit and reaction. All durations are in milliseconds at speed 1:
 * the engine scales them by the playback speed. Timers, frames and cleanups registered here
 * are cancelled automatically when the action ends or is interrupted, so nothing leaks into
 * whatever the character does next.
 */
export interface ActionContext {
  readonly speed: number
  readonly input: ActionInput
  /** Whether the character has room to walk beyond its own box. */
  readonly roaming: boolean
  readonly reducedMotion: boolean
  readonly face: Readonly<AvatarFace>
  readonly mood: Readonly<Mood>

  patch(p: Partial<AvatarFace>): void
  express(expression: Expression): void
  move(motion: Motion | null): void
  activity(name: string | null): void
  /** Points the eyes somewhere. `hold` (default true) stops the eyes from following the cursor. */
  look(gaze: Gaze, hold?: boolean): void
  /** Lets the eyes follow the cursor again. */
  releaseGaze(): void
  blink(double?: boolean): void
  wink(side?: 'left' | 'right', ms?: number): void

  later(ms: number, fn: () => void): void
  /** Runs `fn` every animation frame until it returns false. `dt` is in 60 fps frames, scaled by speed. */
  frame(fn: (dt: number) => boolean | void): void
  onCleanup(fn: () => void): void
  /** Ends the action now (actions that return no duration must call it). */
  finish(): void

  /** Travels to `x` ∈ [-1, 1]; returns the duration (ms at speed 1) and calls `onArrive` on arrival. */
  walkTo(x: number, options?: WalkOptions, onArrive?: () => void): number
  /** Travels to a random spot at least a third of the way away. */
  wander(options?: WalkOptions, onArrive?: () => void): number

  /** Direction to the cursor in gaze units, or null if unknown. */
  cursorGaze(): Gaze | null
  /** Side the cursor is on (-1, 0, 1). */
  cursorSide(): -1 | 0 | 1

  /** Wakes up without the wake-up reaction (for habits that start asleep). */
  wake(): void
  /** Brings sleep closer, as if `ms` more of idle time had passed (a yawn makes you sleepier). */
  tire(ms: number): void
  /** Switches to another habit of this character. */
  play(habitId: string): void

  random(min: number, max: number): number
  chance(probability: number): boolean
  pick<T>(items: readonly T[]): T
}

/** An action returns its duration (ms at speed 1) or nothing, and then calls `ctx.finish()` itself. */
export type Action = (ctx: ActionContext) => number | void

export interface Habit {
  /** Human-readable description ("Chases a mosquito"). */
  label: string
  /** Relative chance of being picked when the character is idle. 0 = only on demand. */
  weight: number
  /** States in which it may play spontaneously (default: awake only). */
  when?: readonly Vigilance[]
  /** Not picked again for this long after playing. */
  cooldownMs?: number | readonly [number, number]
  /** Not picked before this long after the character appears. */
  initialDelayMs?: number | readonly [number, number]
  /** Not picked until the character has been in its current state (awake, drowsy, asleep) this long. */
  minStateMs?: number
  /** Skipped while the person is moving the cursor around the character (gaze habits). */
  quietOnly?: boolean
  run: Action
}

export type BasicHabitId = 'glance' | 'wander' | 'stare' | 'double-blink' | 'wink' | 'doze' | 'distracted'

export interface WorkingProfile {
  /** Expression while working (default 'focused'). */
  expression?: Expression
  /** Activity shown while working (e.g. 'sweep'); renderers also receive `face.working`. */
  activity?: string | null
  /** Gaze positions cycled while thinking. */
  gazes?: readonly Gaze[]
  /** Interval between gaze shifts. */
  stepMs?: readonly [number, number]
  blinkChance?: number
  /** Expression and motion when the work is done (unless `reactions['work-done']` is given). */
  doneExpression?: Expression
  doneMotion?: Motion
}

export interface Personality {
  /** Resting expression. */
  defaultExpression?: Expression
  gaze?: {
    /** Eyes follow the cursor within this many pixels. */
    followRadius?: number
    /** The cursor counts as attention within this many pixels. */
    attentionRadius?: number
    /** How long (ms) a still cursor is still being "watched". */
    memoryMs?: number
  }
  blink?: { intervalMs?: readonly [number, number]; doubleChance?: number }
  idle?: {
    /** Pause between spontaneous habits. */
    intervalMs?: readonly [number, number]
    /** Weight of "do nothing" when picking a habit. */
    restWeight?: number
  }
  sleep?: {
    /** Ignored this long → drowsy. */
    drowsyAfterMs?: number
    /** Ignored this long → asleep. */
    sleepAfterMs?: number
    /** A sleeping character wakes when the cursor comes this close (px). */
    wakeRadius?: number
    /** Activity shown while drowsy / asleep (e.g. 'sit', 'snooze'). */
    drowsyActivity?: string | null
    asleepActivity?: string | null
  }
  temper?: {
    /** Annoyance added by each poke (the threshold is 1). */
    pokeAnnoyance?: number
    /** Half-life of annoyance (ms). */
    halfLifeMs?: number
  }
  touch?: {
    /** Pointer travel over the character (px) that counts as petting. */
    petDistance?: number
    /** Cursor speed (px/ms) that counts as a gust. */
    dashSpeed?: number
  }
  locomotion?: { gait?: Gait; pace?: number }
  /** Weights of the built-in habits (glance, wander…). */
  basics?: Partial<Record<BasicHabitId, number>>
  /** The character's own habits. */
  habits?: Record<string, Habit>
  /** Id of the habit played by `react('signature')`. */
  signature?: string
  reactions?: Partial<Record<ReactionKey, Action>>
  working?: WorkingProfile
}
