import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps, Expression } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './mint-avatar.css'

export const DROP_PALETTE = {
  light: '#a7f3d0',
  base: '#10b981',
  shade: '#047857',
  eye: '#ecfdf5',
  water: '#6ee7b7',
  blush: '#fda4af'
} as const

const EYE_TRAVEL_X = 2.2
const EYE_TRAVEL_Y = 1.6
const BODY =
  'M 0 -9.6 C 3.4 -5.4 8.9 -0.6 8.9 3.2 C 8.9 7.8 5.2 9.8 0 9.8 C -5.2 9.8 -8.9 7.8 -8.9 3.2 C -8.9 -0.6 -3.4 -5.4 0 -9.6 Z'
const DROPLET = 'M0 -1.3 C0.5 -0.6 1 -0.1 1 0.4 C1 1 0.5 1.3 0 1.3 C-0.5 1.3 -1 1 -1 0.4 C-1 -0.1 -0.5 -0.6 0 -1.3 Z'
const FLOOR = 11.4
const Z = 'M0 0 h1.6 l-1.6 1.8 h1.6'
/** Splash: [horizontal travel, launch height] of each droplet. */
const SPLASH = [
  [-8.5, -4],
  [-4.5, -6.5],
  [4.5, -6],
  [8, -3.5]
] as const

const EYE_RY: Record<Exclude<Expression, 'happy' | 'proud'>, number> = {
  normal: 2.05,
  surprised: 2.55,
  focused: 1.2,
  sleepy: 0.65,
  nervous: 2.15,
  grumpy: 1.2
}

function DropEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const { expression } = face
  const closed = face.blink || face.wink === side
  const arc = expression === 'happy' || expression === 'proud' || face.activity === 'breathe'
  return (
    <g transform={`translate(${cx} 0.9)`}>
      <g className="ag-eye" style={{ transform: `scaleY(${closed ? 0.12 : 1})` }}>
        {arc && !closed ? (
          <path
            d={face.activity === 'breathe' ? 'M-1.55 -0.2 Q0 1.1 1.55 -0.2' : 'M-1.65 0.65 Q0 -1.4 1.65 0.65'}
            className="ag-mint-eye-line"
          />
        ) : (
          <ellipse
            rx={expression === 'surprised' ? 1.8 : 1.45}
            ry={arc ? 2.05 : EYE_RY[expression as keyof typeof EYE_RY]}
            className="ag-mint-eye"
          />
        )}
      </g>
    </g>
  )
}

/** Ripples spreading on the floor at `x`. */
function FloorRipples({ x, delay = false }: { x: number; delay?: boolean }): React.JSX.Element {
  return (
    <g transform={`translate(${x} ${FLOOR})`} className={delay ? 'ag-mint-landing ag-mint-landing-late' : 'ag-mint-landing'}>
      <ellipse rx="2.4" ry="0.55" className="ag-mint-floor-ripple" />
      <ellipse rx="2.4" ry="0.55" className="ag-mint-floor-ripple ag-mint-floor-ripple-2" />
    </g>
  )
}

/** A droplet flying along an arc: the outer group travels sideways, the inner one goes up and falls. */
function FlyingDroplet({ from, dx, rise, fall, className }: { from: [number, number]; dx: number; rise: number; fall: number; className: string }) {
  return (
    <g transform={`translate(${from[0]} ${from[1]})`}>
      <g className={`ag-mint-fly-x ${className}`} style={{ '--ag-dx': `${dx}px` } as React.CSSProperties}>
        <g className={`ag-mint-fly-y ${className}`} style={{ '--ag-rise': `${rise}px`, '--ag-fall': `${fall}px` } as React.CSSProperties}>
          <path d={DROPLET} className="ag-mint-droplet" />
        </g>
      </g>
    </g>
  )
}

/** Drop: a zen, slightly shy dewdrop. */
export function MintAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Drop',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const { activity } = face
  const flick = face.facing >= 0 ? 1 : -1

  return (
    <AvatarShell
      name="mint"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...DROP_PALETTE, ...palette }}
      label={label}
      className={className}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <radialGradient id={`mint-skin-${uid}`} cx="38%" cy="32%" r="74%">
            <stop offset="0%" className="ag-mint-stop-light" />
            <stop offset="50%" className="ag-mint-stop-base" />
            <stop offset="100%" className="ag-mint-stop-shade" />
          </radialGradient>
          <clipPath id={`mint-clip-${uid}`}>
            <path d={BODY} />
          </clipPath>
        </defs>

        <ellipse cx="0" cy={FLOOR} rx="7.6" ry="0.9" className="ag-mint-shadow" />

        {face.working && <circle r="12.6" className="ag-mint-ring" />}

        {activity === 'ripple' && (
          <g key={`ripple-${face.activityId}`}>
            <path d={BODY} className="ag-mint-ripple" />
            <path d={BODY} className="ag-mint-ripple ag-mint-ripple-2" />
          </g>
        )}

        <g className="ag-mint-figure">
          <path d={BODY} fill={`url(#mint-skin-${uid})`} />
          <g clipPath={`url(#mint-clip-${uid})`}>
            <path d="M-9 3.6 Q-4.5 2.2 0 3.6 T9 3.6 V10 H-9 Z" className="ag-mint-surface" />
            <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
              <ellipse cx="-5" cy="3.6" rx="1.5" ry="0.8" className="ag-mint-cheek" />
              <ellipse cx="5" cy="3.6" rx="1.5" ry="0.8" className="ag-mint-cheek" />
              <DropEye cx={-2.85} side="left" face={face} />
              <DropEye cx={2.85} side="right" face={face} />
            </g>
          </g>
          <path d="M-3.5 -2.2 Q-2.2 -4.6 -0.8 -5.4" className="ag-mint-gloss" />
        </g>

        {(activity === 'flick' || activity === 'leak') && (
          <g key={`flick-${face.activityId}`}>
            {activity === 'flick' ? (
              <>
                <FlyingDroplet from={[0, -9.4]} dx={flick * 9} rise={-4} fall={FLOOR + 9.4} className="ag-mint-flick" />
                <FloorRipples x={flick * 9} delay />
              </>
            ) : (
              <>
                <FlyingDroplet from={[flick * 3.4, 8.6]} dx={flick * 0.6} rise={0} fall={FLOOR - 8.6} className="ag-mint-leak" />
                <FloorRipples x={flick * 4} delay />
              </>
            )}
          </g>
        )}

        {activity === 'splash' && (
          <g key={`splash-${face.activityId}`}>
            {SPLASH.map(([dx, rise], i) => (
              <FlyingDroplet key={i} from={[0, 8]} dx={dx} rise={rise} fall={FLOOR - 8} className="ag-mint-splash" />
            ))}
            <FloorRipples x={0} />
          </g>
        )}

        {face.vigilance === 'asleep' && (
          <g transform="translate(6.6 -9.6)">
            <path d={Z} className="ag-z ag-mint-z" />
            <path d={Z} className="ag-z ag-z-2 ag-mint-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
