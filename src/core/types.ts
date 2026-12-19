import type { ComponentType, CSSProperties, Ref } from 'react'

/** Normalized eye gaze: x and y in [-1, 1] (0, 0 = center; +y = down). */
export interface Gaze {
  x: number
  y: number
}

/** Universal emotional vocabulary: every character knows how to draw each one. */
export type Expression =
  | 'normal'
  | 'happy'
  | 'surprised'
  | 'focused'
  | 'sleepy'
  | 'nervous'
  | 'grumpy'
  | 'proud'

/** One-shot body motions shared by every character. */
export type Motion = 'boing' | 'jump' | 'shake' | 'glide' | 'wobble' | 'float' | 'nod' | 'pop'

/** How a character travels when it moves sideways. */
export type Gait = 'walk' | 'hop' | 'glide' | 'drift'

/** How awake the character is. Ignored long enough, a character dozes off and then sleeps. */
export type Vigilance = 'awake' | 'drowsy' | 'asleep'

/** Visual family: flat minimalist shapes, expressive illustrated characters or retro pixel art. */
export type AvatarStyle = 'expressive' | 'minimalist' | 'retro'

/** How restless a character is: scales how often it does things and how soon it gets sleepy. */
export type Energy = 'calm' | 'normal' | 'lively'

/** A small creature in drawing space (center = 0, 0; body radius ≈ 10). Used by Lima's mosquito. */
export interface Bug extends Gaze {
  /** 1 = normal; shrinks to 0 when caught. */
  scale: number
}

/** Everything a character needs to draw one frame. */
export interface AvatarFace {
  gaze: Gaze
  blink: boolean
  wink: 'left' | 'right' | null
  expression: Expression
  /** Active one-shot body motion; `motionId` increments on every trigger to restart it. */
  motion: Motion | null
  motionId: number
  /** Character-specific activity being played ('sweep', 'vibe', 'rain', 'dizzy'…). */
  activity: string | null
  /** Increments whenever `activity` changes, to restart one-shot effects. */
  activityId: number
  vigilance: Vigilance
  /** The host app says the assistant is thinking / processing. */
  working: boolean
  /** The host app says the assistant is talking (e.g. streaming a reply). */
  speaking: boolean
  /** Horizontal position in [-1, 1] of the travel the character is allowed. */
  x: number
  /** Real-time duration (ms) of the move towards `x`; 0 = no transition. */
  travelMs: number
  /** Gait used while travelling; null when standing still. */
  gait: Gait | null
  /** Direction the character last moved towards. */
  facing: -1 | 1
  /** Lima's mosquito (null for everyone else). */
  mosquito: Bug | null
}

/** Inner state, exposed for dashboards, debugging and the playground. */
export interface Mood {
  vigilance: Vigilance
  /** 0 = just got attention, 1 = about to fall asleep. */
  boredom: number
  /** 0 = calm, 1 = about to lose its temper. */
  annoyance: number
  /** Short-lived excitement after being played with (0–1). */
  excitement: number
  /** Id of what the character is doing right now, if anything. */
  doing: string | null
}

export type ActivityKind = 'habit' | 'reaction' | 'interaction' | 'state' | 'mode'

/** Emitted every time the character starts doing something. */
export interface ActivityEvent {
  kind: ActivityKind
  id: string
  label: string
  at: number
}

/** Low-level pointer feed (e.g. a global cursor sent over Electron IPC). */
export type CursorSource = (listener: (point: { x: number; y: number }) => void) => () => void

/** Props every character component accepts. */
export interface AvatarRenderProps {
  face: AvatarFace
  /** Size in pixels (the drawing scales through its viewBox). Default 48. */
  size?: number
  /** Animation playback speed (default 1; 0.5 = half speed, 2 = double). */
  speed?: number
  /** Width in pixels of the strip the character may walk along. Defaults to `size` (stays in its own box). */
  stageWidth?: number
  /** Color overrides by palette key (see each character's `palette`). */
  palette?: Partial<Record<string, string>>
  /** Accessible name. Defaults to the character's name. */
  label?: string
  className?: string
  style?: CSSProperties
  /** Element the brain listens to (pointer, visibility). */
  rootRef?: Ref<HTMLDivElement>
}

export interface AvatarDefinition {
  id: string
  name: string
  style: AvatarStyle
  tagline: string
  description: string
  traits: readonly string[]
  /** How it moves, in a few words. */
  movement: string
  accentColor: string
  /** Default colors by key; override them with the `palette` prop. Empty if not themable yet. */
  palette: Readonly<Record<string, string>>
  personality: import('./personality').Personality
  Component: ComponentType<AvatarRenderProps>
}
