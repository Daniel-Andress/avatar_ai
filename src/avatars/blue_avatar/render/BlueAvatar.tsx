import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './blue-avatar.css'

export const BIT_PALETTE = {
  light: '#60a5fa',
  base: '#2563eb',
  shade: '#1e40af',
  hair: '#1e3a8a',
  visor: '#0f172a',
  led: '#bae6fd',
  accent: '#38bdf8'
} as const

const EYE_TRAVEL_X = 1.65
const EYE_TRAVEL_Y = 1.15
const PIXEL = 0.5

/** 5×7 pixel glyphs for the OLED visor. */
const GLYPHS = {
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  x: ['.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '.....'],
  heart: ['.....', '.#.#.', '#####', '#####', '.###.', '..#..', '.....'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '.#.##', '#..##']
} as const

type Glyph = keyof typeof GLYPHS

/** Eyes shown as glyphs during these activities: [left, right] (null = regular eye). */
const GLYPH_EYES: Record<string, readonly [Glyph | null, Glyph | null]> = {
  confused: [null, '?'],
  alert: ['!', '!'],
  love: ['heart', 'heart'],
  error: ['x', 'x'],
  compute: ['%', '%']
}

/** Activities during which the visor shows something other than the eyes. */
const SCREEN_TAKEOVER = new Set(['off', 'boot', 'screensaver'])

function glyphPath(glyph: Glyph): string {
  const size = PIXEL * 0.84
  return GLYPHS[glyph]
    .flatMap((row, r) =>
      [...row].map((cell, c) =>
        cell === '#' ? `M${(c - 2.5) * PIXEL + 0.04} ${(r - 3.5) * PIXEL + 0.04}h${size}v${size}h${-size}Z` : ''
      )
    )
    .join('')
}

const GLYPH_PATHS = Object.fromEntries(Object.keys(GLYPHS).map((g) => [g, glyphPath(g as Glyph)])) as Record<Glyph, string>

function BitEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const glyph = face.activity ? GLYPH_EYES[face.activity]?.[side === 'left' ? 0 : 1] : null
  if (glyph) {
    return (
      <g transform={`translate(${cx} 0.4)`}>
        <path d={GLYPH_PATHS[glyph]} className={glyph === 'heart' || glyph === 'x' ? 'ag-blue-glyph ag-blue-glyph-hot' : 'ag-blue-glyph'} />
      </g>
    )
  }
  const { expression } = face
  const closed = face.blink || face.wink === side
  if (closed) {
    return (
      <g transform={`translate(${cx} 0.4)`}>
        <line x1={-1.5} y1={0} x2={1.5} y2={0} className="ag-blue-led-chevron" />
      </g>
    )
  }
  if (expression === 'happy' || expression === 'proud') {
    return (
      <g transform={`translate(${cx} 0.4)`}>
        <path d="M-1.5 0.6 L0 -1.0 L1.5 0.6" className="ag-blue-led-chevron" />
      </g>
    )
  }
  if (expression === 'grumpy') {
    const tilt = side === 'left' ? 14 : -14
    return (
      <g transform={`translate(${cx} 0.4) rotate(${tilt})`}>
        <rect x={-1.5} y={-0.6} width={3} height={1.3} rx={0.6} className="ag-blue-led" />
      </g>
    )
  }
  const h = expression === 'surprised' ? 3.2 : expression === 'focused' ? 1.1 : expression === 'sleepy' ? 0.65 : 2.3
  const w = expression === 'focused' ? 3.2 : expression === 'surprised' ? 2.8 : 2.4
  return (
    <g transform={`translate(${cx} 0.4)`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w / 2.2} className="ag-blue-led" />
    </g>
  )
}

function Mouth({ face }: { face: AvatarFace }): React.JSX.Element {
  if (face.speaking) {
    return (
      <g transform="translate(0 3.5)">
        {[-1.5, 0, 1.5].map((x, i) => (
          <rect key={x} x={x - 0.45} y={-0.9} width="0.9" height="1.8" rx="0.3" className={`ag-blue-eq ag-blue-eq-${i}`} />
        ))}
      </g>
    )
  }
  if (face.activity === 'error') return <path d="M-2.2 3.5 l0.73 -0.6 l0.73 0.6 l0.73 -0.6 l0.73 0.6 l0.73 -0.6 l0.73 0.6" className="ag-blue-mouth-line" />
  if (face.expression === 'happy' || face.expression === 'proud' || face.activity === 'love') {
    return <path d="M-2.2 3.1 Q0 4.6 2.2 3.1" className="ag-blue-mouth-line" />
  }
  if (face.expression === 'surprised') return <circle cx="0" cy="3.4" r="0.9" className="ag-blue-mouth" />
  return <rect x="-2.2" y="3.1" width="4.4" height="0.85" rx="0.4" className="ag-blue-mouth ag-blue-mouth-bar" />
}

/** Bit: an analytical little cyber-cube with an OLED visor. */
export function BlueAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Bit',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const { activity } = face
  const scanning = activity === 'scan' || face.working
  const takeover = activity !== null && SCREEN_TAKEOVER.has(activity)
  const eyes = () => (
    <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
      <BitEye cx={-3.0} side="left" face={face} />
      <BitEye cx={3.0} side="right" face={face} />
    </g>
  )

  return (
    <AvatarShell
      name="blue"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...BIT_PALETTE, ...palette }}
      label={label}
      className={[scanning && 'ag-blue-scanning', className].filter(Boolean).join(' ')}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <linearGradient id={`blue-shell-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" className="ag-blue-stop-light" />
            <stop offset="55%" className="ag-blue-stop-base" />
            <stop offset="100%" className="ag-blue-stop-shade" />
          </linearGradient>
          <linearGradient id={`blue-visor-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" className="ag-blue-stop-visor" />
            <stop offset="100%" className="ag-blue-stop-visor-deep" />
          </linearGradient>
          <clipPath id={`blue-visor-clip-${uid}`}>
            <rect x="-7.2" y="-4.8" width="14.4" height="10.2" rx="2.5" />
          </clipPath>
        </defs>

        <ellipse cx="0" cy="11.2" rx="7.6" ry="0.9" className="ag-blue-shadow" />

        {face.working && <rect x="-12" y="-12" width="24" height="24" rx="6.5" className="ag-blue-ring" />}

        <g className="ag-blue-figure">
          {/* Antenna (sways from its base) */}
          <g className="ag-blue-antenna">
            <line x1="4.5" y1="-8.2" x2="5.4" y2="-11.6" className="ag-blue-antenna-stem" />
            <circle cx="5.5" cy="-12.1" r="1.3" className="ag-blue-antenna-tip" />
          </g>
          {activity === 'signal' && (
            <g key={`signal-${face.activityId}`} transform="translate(5.5 -12.1)">
              <path d="M2 -1.6 A2.6 2.6 0 0 1 2 1.6" className="ag-blue-wave" />
              <path d="M3.4 -2.8 A4.4 4.4 0 0 1 3.4 2.8" className="ag-blue-wave ag-blue-wave-2" />
            </g>
          )}

          <rect x="-9.4" y="-8.2" width="18.8" height="17.6" rx="4.4" fill={`url(#blue-shell-${uid})`} />
          <path d="M-6.2 -8.0 Q-3.8 -11.6 0.2 -9.6 Q2.2 -11.8 4.0 -8.2 Z" className="ag-blue-hair" />
          <path d="M-5.2 -7.9 Q-2.8 -10.5 0.6 -8.8" className="ag-blue-hair-shine" />

          {/* OLED visor */}
          <rect x="-7.2" y="-4.8" width="14.4" height="10.2" rx="2.5" fill={`url(#blue-visor-${uid})`} />
          <g clipPath={`url(#blue-visor-clip-${uid})`} className="ag-blue-screen">
            {!takeover && (
              <g key={`eyes-${activity === 'glitch' ? face.activityId : 0}`}>
                {activity === 'glitch' && (
                  <>
                    <g className="ag-blue-ghost ag-blue-ghost-c">{eyes()}</g>
                    <g className="ag-blue-ghost ag-blue-ghost-m">{eyes()}</g>
                  </>
                )}
                <g className="ag-blue-face">
                  {eyes()}
                  <Mouth face={face} />
                </g>
              </g>
            )}

            {activity === 'boot' && (
              <g key={`boot-${face.activityId}`}>
                <rect x="-4" y="-0.65" width="8" height="1.3" rx="0.3" className="ag-blue-boot-frame" />
                <rect x="-3.6" y="-0.3" width="7.2" height="0.6" className="ag-blue-boot-bar" />
              </g>
            )}

            {activity === 'screensaver' && (
              <g className="ag-blue-saver-x">
                <g className="ag-blue-saver-y">
                  <rect x="-0.85" y="-0.85" width="1.7" height="1.7" rx="0.2" className="ag-blue-saver-dot" />
                </g>
              </g>
            )}

            {activity === 'low-battery' && (
              <g transform="translate(3.4 -3.9)">
                <rect x="0" y="0" width="2.4" height="1.2" rx="0.2" className="ag-blue-battery" />
                <rect x="2.45" y="0.35" width="0.3" height="0.5" className="ag-blue-battery-tip" />
                <rect x="0.25" y="0.25" width="0.55" height="0.7" className="ag-blue-battery-level" />
              </g>
            )}

            {scanning && !takeover && (
              <g>
                <rect x="-7.2" y="-0.6" width="14.4" height="1.1" className="ag-blue-scanline" />
                <rect x="-6.4" y="-3.8" width="1.8" height="0.7" rx="0.3" className="ag-blue-data-bar" />
                <rect x="4.6" y="3.4" width="1.8" height="0.7" rx="0.3" className="ag-blue-data-bar" />
              </g>
            )}
          </g>
          <path d="M-6.4 -3.9 L-2.2 -3.9" className="ag-blue-glass" />
        </g>
      </svg>
    </AvatarShell>
  )
}
