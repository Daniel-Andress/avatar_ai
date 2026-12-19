import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps, Expression } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './coral-avatar.css'

export const MOCHI_PALETTE = {
  light: '#fecdd3',
  base: '#fb7185',
  shade: '#e11d48',
  eye: '#fff7ed',
  blush: '#be123c'
} as const

const EYE_TRAVEL_X = 2.4
const EYE_TRAVEL_Y = 1.7
const Z = 'M0 0 h1.6 l-1.6 1.8 h1.6'

const EYE_RY: Record<Exclude<Expression, 'happy' | 'proud'>, number> = {
  normal: 2.15,
  surprised: 2.6,
  focused: 1.25,
  sleepy: 0.7,
  nervous: 2.25,
  grumpy: 1.2
}

/** Activities in which Mochi closes its eyes contentedly. */
const CONTENT = new Set(['stretch', 'melt', 'knead'])

function MochiEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const { expression } = face
  if (face.vigilance === 'asleep' || (face.activity && CONTENT.has(face.activity))) {
    const asleep = face.vigilance === 'asleep'
    return (
      <g transform={`translate(${cx} -0.2)`}>
        <path d={asleep ? 'M-1.6 -0.2 Q0 1.2 1.6 -0.2' : 'M-1.7 0.7 Q0 -1.5 1.7 0.7'} className="ag-coral-eye-line" />
      </g>
    )
  }
  const closed = face.blink || face.wink === side
  const arc = expression === 'happy' || expression === 'proud'
  return (
    <g transform={`translate(${cx} -0.2)`}>
      <g className="ag-eye" style={{ transform: `scaleY(${closed ? 0.12 : 1})` }}>
        {arc && !closed ? (
          <path d="M-1.7 0.7 Q0 -1.5 1.7 0.7" className="ag-coral-eye-line" />
        ) : (
          <ellipse
            rx={expression === 'surprised' ? 1.9 : 1.55}
            ry={arc ? 2.15 : EYE_RY[expression as keyof typeof EYE_RY]}
            className="ag-coral-eye"
          />
        )}
      </g>
    </g>
  )
}

/** Mochi: a soft coral jelly with the soul of a cat. */
export function CoralAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Mochi',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const { activity } = face

  return (
    <AvatarShell
      name="coral"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...MOCHI_PALETTE, ...palette }}
      label={label}
      className={className}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <radialGradient id={`coral-skin-${uid}`} cx="36%" cy="28%" r="76%">
            <stop offset="0%" className="ag-coral-stop-light" />
            <stop offset="48%" className="ag-coral-stop-base" />
            <stop offset="100%" className="ag-coral-stop-shade" />
          </radialGradient>
          <clipPath id={`coral-clip-${uid}`}>
            <rect x="-9.4" y="-9.2" width="18.8" height="18.4" rx="7.2" />
          </clipPath>
        </defs>

        <ellipse cx="0" cy="10.9" rx="8" ry="1" className="ag-coral-shadow" />

        {face.working && <rect x="-12" y="-11.8" width="24" height="23.6" rx="9" className="ag-coral-ring" />}

        {activity === 'pulse' && (
          <rect key={`pulse-${face.activityId}`} x="-9.8" y="-9.6" width="19.6" height="19.2" rx="7.6" className="ag-coral-pulse" />
        )}

        <g className="ag-coral-figure">
          <rect x="-9.4" y="-9.2" width="18.8" height="18.4" rx="7.2" fill={`url(#coral-skin-${uid})`} />
          <g clipPath={`url(#coral-clip-${uid})`}>
            <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
              <ellipse cx="-5.1" cy="2.5" rx="1.7" ry="0.95" className="ag-coral-cheek" />
              <ellipse cx="5.1" cy="2.5" rx="1.7" ry="0.95" className="ag-coral-cheek" />
              <MochiEye cx={-3.1} side="left" face={face} />
              <MochiEye cx={3.1} side="right" face={face} />
            </g>
          </g>
          <ellipse cx="-3.6" cy="-5.6" rx="2.5" ry="1.15" className="ag-coral-gloss" />
        </g>

        {activity === 'melt' && (
          <g key={`purr-${face.activityId}`}>
            <path d="M-12.6 1 q0.6 -0.8 1.2 0 t1.2 0" className="ag-coral-purr" />
            <path d="M10.2 1 q0.6 -0.8 1.2 0 t1.2 0" className="ag-coral-purr ag-coral-purr-2" />
          </g>
        )}

        {activity === 'hiss' && (
          <g transform="translate(8.6 -9.4)">
            <g key={`hiss-${face.activityId}`} className="ag-coral-vein">
              <path d="M-1.4 -0.3 Q-0.5 -0.4 -0.3 -1.4 M0.3 -1.4 Q0.5 -0.4 1.4 -0.3 M1.4 0.3 Q0.5 0.4 0.3 1.4 M-0.3 1.4 Q-0.5 0.4 -1.4 0.3" />
            </g>
          </g>
        )}

        {face.vigilance === 'asleep' && (
          <g transform="translate(8 -8.4)">
            <path d={Z} className="ag-z ag-coral-z" />
            <path d={Z} className="ag-z ag-z-2 ag-coral-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
