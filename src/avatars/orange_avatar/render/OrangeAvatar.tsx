import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './orange-avatar.css'

export const SPARK_PALETTE = {
  light: '#fdba74',
  base: '#f97316',
  shade: '#c2410c',
  hair: '#ea580c',
  brow: '#7c2d12',
  eye: '#ffffff',
  pupil: '#431407',
  sweat: '#38bdf8',
  bulb: '#fef08a'
} as const

const EYE_TRAVEL_X = 1.7
const EYE_TRAVEL_Y = 1.25
const Z = 'M0 0 h1.6 l-1.6 1.8 h1.6'
const ZAP = 'M0 0 l0.9 -1.1 l-0.7 -0.2 l1 -1.3'

const TRIANGLE_PATH =
  'M -1.5 -8.2 C -0.5 -8.9 0.5 -8.9 1.5 -8.2 C 5.2 -2.4 8.6 4.0 8.8 7.2 C 8.9 9.2 -8.9 9.2 -8.8 7.2 C -8.6 4.0 -5.2 -2.4 -1.5 -8.2 Z'
const SQUARE_PATH =
  'M -7.6 -8.0 C -3.0 -8.4 3.0 -8.4 7.6 -8.0 C 9.0 -7.8 9.0 4.2 8.8 7.2 C 8.9 9.2 -8.9 9.2 -8.8 7.2 C -9.0 4.2 -9.0 -7.8 -7.6 -8.0 Z'

/** Activities that make it sweat and raise its brows. */
const PANIC = new Set(['panic', 'pace', 'worry', 'jolt'])

function SparkEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const { expression } = face
  if (face.activity === 'faint') {
    return (
      <g transform={`translate(${cx} 1.3)`}>
        <path d="M-1.2 -1.2 L1.2 1.2 M1.2 -1.2 L-1.2 1.2" className="ag-orange-eye-line" />
      </g>
    )
  }
  const closed = face.blink || face.wink === side
  const squint = expression === 'nervous' && side === 'left'
  if (closed) {
    return (
      <g transform={`translate(${cx} 1.3)`}>
        <path d="M-1.5 0 L1.5 0" className="ag-orange-eye-line" />
      </g>
    )
  }
  if (expression === 'happy' || expression === 'proud') {
    return (
      <g transform={`translate(${cx} 1.3)`}>
        <path d="M-1.5 0.6 Q0 -1.3 1.5 0.6" className="ag-orange-eye-line" />
      </g>
    )
  }
  const ry = squint ? 0.65 : expression === 'surprised' ? 2.25 : expression === 'focused' ? 1.15 : expression === 'sleepy' ? 0.75 : 1.85
  const rx = expression === 'surprised' ? 1.9 : 1.55
  return (
    <g transform={`translate(${cx} 1.3)`}>
      <ellipse rx={rx} ry={ry} className="ag-orange-eye" />
      {!squint && expression !== 'sleepy' && (
        <circle
          cx={face.gaze.x * 0.45}
          cy={face.gaze.y * 0.4}
          r={expression === 'surprised' ? 0.65 : 0.8}
          className="ag-orange-pupil"
        />
      )}
    </g>
  )
}

function Mouth({ face }: { face: AvatarFace }): React.JSX.Element {
  const { expression, activity } = face
  if (face.speaking) return <ellipse cx="0" cy="5.3" rx="1.3" ry="0.9" className="ag-orange-mouth-open ag-orange-talk" />
  if (activity === 'faint' || expression === 'surprised') {
    return <ellipse cx="0" cy="5.4" rx="1.15" ry="1.35" className="ag-orange-mouth-open" />
  }
  if (expression === 'nervous' || (activity && PANIC.has(activity))) {
    return <path d="M-2.2 5.2 Q-1.1 4.4 0 5.2 Q1.1 6.0 2.2 5.2" className="ag-orange-mouth" />
  }
  if (expression === 'happy' || expression === 'proud') return <path d="M-2.2 4.8 Q0 6.8 2.2 4.8" className="ag-orange-mouth ag-orange-mouth-bold" />
  if (expression === 'grumpy') return <path d="M-1.8 5.8 Q0 4.9 1.8 5.8" className="ag-orange-mouth" />
  return <path d="M-1.8 5.2 Q0 5.9 1.8 5.2" className="ag-orange-mouth" />
}

/** Spark: a dramatic, high-energy spiky triangle. */
export function OrangeAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Spark',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const { activity } = face
  const squareMode = face.expression === 'focused' || face.working || activity === 'eureka' || activity === 'flicker'
  const panicMode = (activity !== null && PANIC.has(activity)) || face.expression === 'nervous'
  const bulb = activity === 'flicker' ? 'flicker' : activity === 'eureka' && face.expression === 'proud' ? 'lit' : null

  return (
    <AvatarShell
      name="orange"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...SPARK_PALETTE, ...palette }}
      label={label}
      className={[panicMode && 'ag-orange-panic', className].filter(Boolean).join(' ')}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <linearGradient id={`orange-skin-${uid}`} x1="25%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" className="ag-orange-stop-light" />
            <stop offset="42%" className="ag-orange-stop-base" />
            <stop offset="100%" className="ag-orange-stop-shade" />
          </linearGradient>
        </defs>

        <ellipse cx="0" cy="10.4" rx="8" ry="0.9" className="ag-orange-shadow" />

        {face.working && <circle r="12.6" className="ag-orange-think-ring" />}

        <g className="ag-orange-figure">
          {/* Wild 3-spike tangerine hair */}
          <g transform={squareMode ? 'translate(0 -0.2) scale(1.05)' : undefined}>
            <g className="ag-orange-hair">
              <path d="M-3.2 -7.6 L-5.1 -11.9 L-1.4 -9.5 L0.1 -13.1 L1.9 -9.4 L5.2 -11.4 L3.4 -7.5 Z" className="ag-orange-hair-fill" />
              <path d="M-1.5 -8.5 L0.1 -12.3 L1.4 -8.6" className="ag-orange-hair-shine" />
            </g>
          </g>

          {/* Morphing triangle <-> square body */}
          <path d={squareMode ? SQUARE_PATH : TRIANGLE_PATH} fill={`url(#orange-skin-${uid})`} className="ag-orange-shape" />

          <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
            <path
              d={panicMode ? 'M-4.3 -1.2 L-1.5 -2.2' : squareMode ? 'M-4.3 -1.4 L-1.4 -0.4' : 'M-4.2 -1.2 L-1.5 -1.4'}
              className="ag-orange-brow"
            />
            <path
              d={panicMode ? 'M1.5 -2.7 L4.4 -1.4' : squareMode ? 'M1.4 -0.4 L4.3 -1.4' : 'M1.5 -1.4 L4.2 -1.2'}
              className="ag-orange-brow"
            />
            <SparkEye cx={-2.8} side="left" face={face} />
            <SparkEye cx={2.8} side="right" face={face} />
            <Mouth face={face} />
          </g>

          {panicMode && (
            <path d="M7.8 -1.8 C8.6 -0.3 9.0 0.7 7.8 1.2 C6.6 0.7 7.0 -0.3 7.8 -1.8 Z" className="ag-orange-sweat" />
          )}
        </g>

        {activity === 'static' && (
          <g key={`static-${face.activityId}`}>
            <g transform="translate(-7.4 -10.6) rotate(-30)">
              <path d={ZAP} className="ag-orange-zap" />
            </g>
            <g transform="translate(6.2 -12.4) rotate(25)">
              <path d={ZAP} className="ag-orange-zap ag-orange-zap-2" />
            </g>
            <g transform="translate(-0.6 -14.4) rotate(5)">
              <path d={ZAP} className="ag-orange-zap ag-orange-zap-3" />
            </g>
          </g>
        )}

        {bulb && (
          <g transform="translate(8.4 -9.2)">
            <g key={`bulb-${face.activityId}`} className={`ag-orange-bulb ag-orange-bulb-${bulb}`}>
              <circle r="2.2" className="ag-orange-bulb-glass" />
              <rect x="-0.9" y="2" width="1.8" height="0.9" rx="0.3" className="ag-orange-bulb-base" />
              {bulb === 'lit' && (
                <path
                  d="M0 -3.4 V-2.5 M0 2.5 V3.4 M-3.4 0 H-2.5 M2.5 0 H3.4 M-2.3 -2.3 L-1.7 -1.7 M1.7 1.7 L2.3 2.3 M-2.3 2.3 L-1.7 1.7 M1.7 -1.7 L2.3 -2.3"
                  className="ag-orange-bulb-rays"
                />
              )}
            </g>
          </g>
        )}

        {face.vigilance === 'asleep' && (
          <g transform="translate(7 -10.6)">
            <path d={Z} className="ag-z ag-orange-z" />
            <path d={Z} className="ag-z ag-z-2 ag-orange-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
