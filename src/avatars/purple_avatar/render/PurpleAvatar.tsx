import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './purple-avatar.css'

export const SWEEP_PALETTE = {
  light: '#c4b5fd',
  base: '#8b5cf6',
  shade: '#5b21b6',
  ears: '#6d28d9',
  earInner: '#ddd6fe',
  hair: '#4c1d95',
  eye: '#ffffff',
  sparkle: '#e9d5ff'
} as const

const EYE_TRAVEL_X = 1.9
const EYE_TRAVEL_Y = 0.85
const BRISTLES = [-7.5, -5, -2.5, 0, 2.5, 5, 7.5]
const SPARKLE_L = 'M-11.8 7.5 L-11.2 6.2 L-10.6 7.5 L-9.3 8.1 L-10.6 8.7 L-11.2 10 L-11.8 8.7 L-13.1 8.1 Z'
const SPARKLE_R = 'M11.2 6.8 L11.7 5.8 L12.2 6.8 L13.2 7.3 L12.2 7.8 L11.7 8.8 L11.2 7.8 L10.2 7.3 Z'

function SweepEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const closed = face.blink || face.wink === side
  const e = face.expression
  if (closed) {
    return (
      <g transform={`translate(${cx} 0.4)`}>
        <path d="M-1.5 0 Q0 0.8 1.5 0" className="ag-purple-line" />
      </g>
    )
  }
  if (e === 'happy' || e === 'proud') {
    return (
      <g transform={`translate(${cx} 0.4)`}>
        <path d="M-1.5 0.6 Q0 -1.3 1.5 0.6" className="ag-purple-line ag-purple-line-bold" />
      </g>
    )
  }
  if (e === 'sleepy') {
    return (
      <g transform={`translate(${cx} 0.4)`}>
        <path d="M-1.6 0 H1.6" className="ag-purple-lid" />
        <path d="M-1.3 0.15 Q0 0.95 1.3 0.15" className="ag-purple-eye-white" />
      </g>
    )
  }
  const px = face.gaze.x * 0.5
  if (e === 'surprised' || e === 'nervous') {
    const ry = e === 'surprised' ? 2 : 1.7
    return (
      <g transform={`translate(${cx} 0.4)`}>
        <ellipse rx={e === 'surprised' ? 1.75 : 1.5} ry={ry} className="ag-purple-eye-white" />
        <circle cx={px} cy={face.gaze.y * 0.4} r={e === 'nervous' ? 0.45 : 0.6} className="ag-purple-pupil" />
      </g>
    )
  }
  // Chill, half-lidded eyes: flat lid on top, round bottom.
  const top = e === 'focused' ? -0.1 : e === 'grumpy' ? 0 : -0.55
  const depth = e === 'focused' ? 1.15 : 1.5
  const tilt = e === 'grumpy' ? (side === 'left' ? 12 : -12) : 0
  return (
    <g transform={`translate(${cx} 0.4) rotate(${tilt})`}>
      <path d={`M-1.55 ${top} A1.55 ${depth} 0 0 0 1.55 ${top} Z`} className="ag-purple-eye-white" />
      <circle cx={px} cy={top + depth * 0.5 + face.gaze.y * 0.2} r={0.6} className="ag-purple-pupil" />
      <path d={`M-1.85 ${top} H1.85`} className="ag-purple-lid" />
    </g>
  )
}

function Mouth({ face }: { face: AvatarFace }): React.JSX.Element {
  if (face.activity === 'yawn') return <ellipse cx="0" cy="3.2" rx="1.2" ry="1.45" className="ag-purple-yawn" />
  if (face.speaking) return <ellipse cx="0" cy="3" rx="1.05" ry="0.8" className="ag-purple-talk" />
  if (face.expression === 'surprised') return <circle cx="0" cy="2.9" r="0.8" className="ag-purple-eye-white" />
  if (face.expression === 'grumpy') return <path d="M-1.4 3.2 Q0 2.5 1.4 3.2" className="ag-purple-line" />
  return <path d="M-1.8 2.6 Q-0.9 3.6 0 2.7 Q0.9 3.6 1.8 2.6" className="ag-purple-line" />
}

function Note(): React.JSX.Element {
  return (
    <g className="ag-purple-note-shape">
      <ellipse cx="0" cy="0" rx="0.72" ry="0.52" transform="rotate(-20)" />
      <path d="M0.62 -0.15 V-2.7 Q1.7 -2.2 1.9 -1.2" />
    </g>
  )
}

/** Sweep: a chill lo-fi sweeper bot. */
export function PurpleAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Sweep',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const sweeping = face.activity === 'sweep'
  const dusty = sweeping || face.gait === 'glide'
  const trail = -face.facing
  const musical = face.activity === 'vibe' || face.activity === 'snooze'

  return (
    <AvatarShell
      name="purple"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...SWEEP_PALETTE, ...palette }}
      label={label}
      customGait
      className={className}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <linearGradient id={`purple-shell-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" className="ag-purple-stop-light" />
            <stop offset="50%" className="ag-purple-stop-base" />
            <stop offset="100%" className="ag-purple-stop-shade" />
          </linearGradient>
        </defs>

        {face.working && <ellipse cx="0" cy="0.5" rx="13.5" ry="9" className="ag-purple-ring" />}

        <ellipse cx="0" cy="9" rx="10" ry="1.1" className="ag-purple-shadow" />

        {dusty && (
          <g key={`dust-${face.facing}`}>
            <circle cx={trail * 9.4} cy="8" r="1.1" className="ag-purple-dust" />
            <circle cx={trail * 11} cy="7.4" r="0.8" className="ag-purple-dust ag-purple-dust-2" />
            <circle cx={trail * 12.2} cy="8.2" r="0.6" className="ag-purple-dust ag-purple-dust-3" />
          </g>
        )}

        <g className="ag-purple-figure">
          <g className="ag-purple-bristles">
            {BRISTLES.map((bx) => (
              <line key={bx} x1={bx} y1="5.1" x2={bx} y2="8.2" />
            ))}
          </g>

          <g className="ag-purple-head">
            <g className="ag-purple-ears">
              <path d="M-8.6 -4.4 L-9.8 -8.6 L-5.2 -6.2 Z" className="ag-purple-ear" />
              <path d="M8.6 -4.4 L9.8 -8.6 L5.2 -6.2 Z" className="ag-purple-ear" />
              <path d="M-8.1 -5.1 L-9.0 -7.6 L-6.2 -6.0 Z" className="ag-purple-ear-inner" />
              <path d="M8.1 -5.1 L9.0 -7.6 L6.2 -6.0 Z" className="ag-purple-ear-inner" />
            </g>

            <rect x="-11.4" y="-6.0" width="22.8" height="11.6" rx="5.6" fill={`url(#purple-shell-${uid})`} />
            <path
              d="M-5.2 -5.9 Q-2.2 -2.6 0.2 -5.4 Q2.8 -2.8 5.2 -5.9 Q1.8 -7.8 -1.8 -7.2 Z"
              className="ag-purple-bangs"
            />

            <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
              <SweepEye cx={-3.6} side="left" face={face} />
              <SweepEye cx={3.6} side="right" face={face} />
              <Mouth face={face} />
            </g>
          </g>
        </g>

        {musical && (
          <g key={`notes-${face.activityId}`}>
            <g transform="translate(-10.6 -8.8)">
              <g className="ag-purple-note">
                <Note />
              </g>
            </g>
            <g transform="translate(10.2 -9.4) scale(0.85)">
              <g className="ag-purple-note ag-purple-note-2">
                <Note />
              </g>
            </g>
            <g transform="translate(-7.6 -11.2) scale(0.7)">
              <g className="ag-purple-note ag-purple-note-3">
                <Note />
              </g>
            </g>
          </g>
        )}

        {face.activity === 'clean' && (
          <g>
            <path d={SPARKLE_L} className="ag-purple-sparkle" />
            <path d={SPARKLE_R} className="ag-purple-sparkle ag-purple-sparkle-2" />
            <path d="M0 -1.2 L0.35 -0.35 L1.2 0 L0.35 0.35 L0 1.2 L-0.35 0.35 L-1.2 0 L-0.35 -0.35 Z" transform="translate(0 -9.6)" className="ag-purple-glint" />
          </g>
        )}

        {face.vigilance === 'asleep' && (
          <g transform="translate(7.8 -10.6)">
            <path d="M0 0 h1.6 l-1.6 1.8 h1.6" className="ag-z ag-purple-z" />
            <path d="M0 0 h1.6 l-1.6 1.8 h1.6" className="ag-z ag-z-2 ag-purple-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
