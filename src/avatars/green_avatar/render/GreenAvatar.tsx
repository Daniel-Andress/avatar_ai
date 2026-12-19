import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps, Bug, Expression } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './green-avatar.css'

export const LIMA_PALETTE = {
  light: '#c9f270',
  base: '#7cb518',
  shade: '#467807',
  eye: '#ffffff',
  blush: '#ff8fa3',
  bug: '#142004'
} as const

const EYE_TRAVEL_X = 2.7
const EYE_TRAVEL_Y = 2.1
/** Spiral drawn from the center outwards with growing half-arcs. */
const STAR = 'M0 -1.1 L0.3 -0.3 L1.1 0 L0.3 0.3 L0 1.1 L-0.3 0.3 L-1.1 0 L-0.3 -0.3 Z'
const SPIRAL = 'M0 0 a0.35 0.35 0 0 1 0.7 0 a0.7 0.7 0 0 1 -1.4 0 a1.05 1.05 0 0 1 2.1 0 a1.4 1.4 0 0 1 -2.8 0'

const EYE_RY: Record<Exclude<Expression, 'happy' | 'proud'>, number> = {
  normal: 2.3,
  surprised: 2.75,
  focused: 1.45,
  sleepy: 0.75,
  nervous: 2.4,
  grumpy: 1.35
}

function Eye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const closed = face.blink || face.wink === side
  if (face.activity === 'dizzy' && !closed) {
    return (
      <g transform={`translate(${cx} -0.6)`}>
        <path d={SPIRAL} className="ag-green-spiral" />
      </g>
    )
  }
  const arc = face.expression === 'happy' || face.expression === 'proud'
  return (
    <g transform={`translate(${cx} -0.6)`}>
      <g className="ag-eye" style={{ transform: `scaleY(${closed ? 0.12 : 1})` }}>
        {arc && !closed ? (
          <path d="M-1.9 0.9 Q0 -1.8 1.9 0.9" className="ag-green-eye-arc" />
        ) : (
          <ellipse
            rx={face.expression === 'surprised' ? 2.05 : 1.65}
            ry={arc ? 2.3 : EYE_RY[face.expression as keyof typeof EYE_RY]}
            className="ag-green-eye-ball"
          />
        )}
      </g>
    </g>
  )
}

function Mosquito({ bug }: { bug: Bug }): React.JSX.Element {
  return (
    <g transform={`translate(${bug.x.toFixed(2)} ${bug.y.toFixed(2)}) scale(${bug.scale.toFixed(2)})`}>
      <ellipse cx={-0.75} cy={-0.7} rx={1.1} ry={0.5} className="ag-green-wing" />
      <ellipse cx={0.75} cy={-0.7} rx={1.1} ry={0.5} className="ag-green-wing ag-green-wing-r" />
      <circle r={0.95} className="ag-green-bug" />
    </g>
  )
}

/** Lima: a bouncy citrus orb. */
export function GreenAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Lima',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const calm = face.vigilance === 'awake' && !face.activity && !face.mosquito && !face.working
  const lean = calm ? face.gaze.x * 7 : 0

  return (
    <AvatarShell
      name="green"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...LIMA_PALETTE, ...palette }}
      label={label}
      customGait
      className={className}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <radialGradient id={`green-skin-${uid}`} cx="38%" cy="30%" r="75%">
            <stop offset="0%" className="ag-green-stop-light" />
            <stop offset="48%" className="ag-green-stop-base" />
            <stop offset="100%" className="ag-green-stop-shade" />
          </radialGradient>
          <clipPath id={`green-clip-${uid}`}>
            <circle r="9.6" />
          </clipPath>
        </defs>

        {face.working && (
          <g>
            <circle r="13" className="ag-green-orbit-ring" />
            <g className="ag-green-orbit-spin">
              <circle r="14.5" fill="none" />
              <circle cx="0" cy="-13" r="1.4" className="ag-green-spark" />
              <circle cx="11.2" cy="6.5" r="0.95" className="ag-green-spark ag-green-spark-2" />
              <circle cx="-11.2" cy="6.5" r="0.7" className="ag-green-spark ag-green-spark-3" />
            </g>
          </g>
        )}

        <ellipse cx="0" cy="11.3" rx="6.8" ry="1.15" className="ag-green-shadow" />

        <g className="ag-green-lean" style={{ transform: `rotate(${lean.toFixed(2)}deg)` }}>
          <g className="ag-green-figure">
            <circle r="9.6" fill={`url(#green-skin-${uid})`} />
            <g clipPath={`url(#green-clip-${uid})`}>
              <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
                <ellipse cx="-4.6" cy="2.5" rx="1.7" ry="0.9" className="ag-green-blush" />
                <ellipse cx="4.6" cy="2.5" rx="1.7" ry="0.9" className="ag-green-blush" />
                <Eye cx={-3.1} side="left" face={face} />
                <Eye cx={3.1} side="right" face={face} />
              </g>
              {face.mosquito && <Mosquito bug={face.mosquito} />}
            </g>
            <ellipse cx={-3.6} cy={-5.6} rx={2.6} ry={1.25} className="ag-green-gloss" />
          </g>
        </g>

        {face.activity === 'dizzy' && (
          <g>
            <g transform="translate(-6 -11) scale(1.35)">
              <path d={STAR} className="ag-green-star" />
            </g>
            <g transform="translate(6.5 -10.5) scale(1.05)">
              <path d={STAR} className="ag-green-star ag-green-star-2" />
            </g>
          </g>
        )}

        {face.vigilance === 'asleep' && (
          <g transform="translate(7.6 -8.6)">
            <path d="M0 0 h1.6 l-1.6 1.8 h1.6" className="ag-z ag-green-z" />
            <path d="M0 0 h1.6 l-1.6 1.8 h1.6" className="ag-z ag-z-2 ag-green-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
