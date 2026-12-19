import { useId, useRef } from 'react'
import type { AvatarFace, AvatarRenderProps, Expression, Gaze } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './indigo-avatar.css'

export const ORBITA_PALETTE = {
  light: '#a5b4fc',
  base: '#6366f1',
  shade: '#312e81',
  eye: '#eef2ff',
  ring: '#c7d2fe',
  moon: '#fef3c7',
  blush: '#f9a8d4',
  star: '#fde68a'
} as const

const EYE_TRAVEL_X = 2.3
const EYE_TRAVEL_Y = 1.65
const RING_RX = 12.8
const RING_RY = 3.6
const RING_TILT = -18
const SQUASH = RING_RY / RING_RX
/** Where the moon rests on its orbit when nothing attracts it (degrees, 0 = right, 90 = front). */
const REST_ANGLE = 28
const Z = 'M0 0 h1.6 l-1.6 1.8 h1.6'
/** Activities in which CSS drives the moon around its orbit. */
const ORBITING = new Set(['orbit', 'spin', 'twirl'])
const STAR = 'M0 -1 L0.26 -0.26 L1 0 L0.26 0.26 L0 1 L-0.26 0.26 L-1 0 L-0.26 -0.26 Z'

const EYE_RY: Record<Exclude<Expression, 'happy' | 'proud'>, number> = {
  normal: 2.0,
  surprised: 2.45,
  focused: 1.15,
  sleepy: 0.65,
  nervous: 2.1,
  grumpy: 1.15
}

/** Angle on the orbit closest to where the eyes look (the moon is drawn to the cursor). */
function attraction(gaze: Gaze): number | null {
  if (Math.hypot(gaze.x, gaze.y) < 0.18) return null
  const tilt = (-RING_TILT * Math.PI) / 180
  const x = gaze.x * Math.cos(tilt) - gaze.y * Math.sin(tilt)
  const y = gaze.x * Math.sin(tilt) + gaze.y * Math.cos(tilt)
  return (Math.atan2(y / SQUASH, x) * 180) / Math.PI
}

function OrbitaEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const { expression } = face
  const closed = face.blink || face.wink === side
  const arc = expression === 'happy' || expression === 'proud'
  return (
    <g transform={`translate(${cx} -0.3)`}>
      <g className="ag-eye" style={{ transform: `scaleY(${closed ? 0.12 : 1})` }}>
        {arc && !closed ? (
          <path d="M-1.6 0.65 Q0 -1.4 1.6 0.65" className="ag-indigo-eye-line" />
        ) : (
          <ellipse
            rx={expression === 'surprised' ? 1.75 : 1.4}
            ry={arc ? 2 : EYE_RY[expression as keyof typeof EYE_RY]}
            className="ag-indigo-eye"
          />
        )}
      </g>
    </g>
  )
}

/**
 * The moon travels along the (squashed) orbit: rotate in a flattened frame, counter-rotate and
 * un-flatten so it stays round. Both rotations transition together, so it glides along the ring.
 */
function Moon({ angle }: { angle: number }): React.JSX.Element {
  return (
    <g transform={`scale(1 ${SQUASH})`} style={{ '--ag-moon': `${angle}deg` } as React.CSSProperties}>
      <g className="ag-indigo-orbit" style={{ transform: `rotate(${angle}deg)` }}>
        <circle r="15" fill="none" />
        <g transform={`translate(${RING_RX} 0)`}>
          <g className="ag-indigo-orbit-counter" style={{ transform: `rotate(${-angle}deg)` }}>
            <g transform={`scale(1 ${1 / SQUASH})`}>
              <circle r="1.55" className="ag-indigo-moon" />
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

/** Orbita: a contemplative little planet with a moon that has a mind of its own. */
export function IndigoAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Orbita',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const { activity } = face
  const calm = face.vigilance === 'awake' && !activity && !face.working
  const attracted = face.vigilance === 'awake' && !face.working && !(activity && ORBITING.has(activity))

  // Keep the angle continuous so the moon always takes the short way round.
  const lastAngle = useRef(REST_ANGLE)
  const target =
    activity === 'hide' ? -90 : attracted ? (attraction(face.gaze) ?? REST_ANGLE) : face.working ? lastAngle.current : REST_ANGLE
  const angle = lastAngle.current + ((((target - lastAngle.current) % 360) + 540) % 360) - 180
  lastAngle.current = angle
  const tilt = RING_TILT + (calm ? face.gaze.x * 7 : 0)

  return (
    <AvatarShell
      name="indigo"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...ORBITA_PALETTE, ...palette }}
      label={label}
      className={className}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <radialGradient id={`indigo-skin-${uid}`} cx="36%" cy="30%" r="74%">
            <stop offset="0%" className="ag-indigo-stop-light" />
            <stop offset="48%" className="ag-indigo-stop-base" />
            <stop offset="100%" className="ag-indigo-stop-shade" />
          </radialGradient>
          <clipPath id={`indigo-clip-${uid}`}>
            <circle r="8.2" />
          </clipPath>
          <clipPath id={`indigo-front-${uid}`}>
            <rect x="-16" y="0" width="32" height="16" />
          </clipPath>
        </defs>

        {activity === 'stargaze' && (
          <g key={`sky-${face.activityId}`}>
            <g transform="translate(-9.5 -12) scale(1.6)">
              <path d={STAR} className="ag-indigo-star" />
            </g>
            <g transform="translate(2 -13.4) scale(1.2)">
              <path d={STAR} className="ag-indigo-star ag-indigo-star-2" />
            </g>
            <g transform="translate(10.5 -11.2) scale(1.4)">
              <path d={STAR} className="ag-indigo-star ag-indigo-star-3" />
            </g>
            <path d="M-13 -14.2 L-6.5 -11.6" pathLength={1} className="ag-indigo-meteor" />
          </g>
        )}

        <ellipse cx="0" cy="12.2" rx="6" ry="0.85" className="ag-indigo-shadow" />

        <g className="ag-indigo-system">
          <circle r="15" fill="none" />

          {/* Back half of the ring, with the moon when it passes behind */}
          <g className="ag-indigo-ring" style={{ transform: `rotate(${tilt}deg)` }}>
            <circle r="15" fill="none" />
            <path d={`M${-RING_RX} 0 A${RING_RX} ${RING_RY} 0 0 1 ${RING_RX} 0`} className="ag-indigo-ring-back" />
            <Moon angle={angle} />
          </g>

          <g className="ag-indigo-figure">
            <circle r="8.2" fill={`url(#indigo-skin-${uid})`} />
            <g clipPath={`url(#indigo-clip-${uid})`}>
              <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
                <ellipse cx="-4.4" cy="2.3" rx="1.4" ry="0.8" className="ag-indigo-cheek" />
                <ellipse cx="4.4" cy="2.3" rx="1.4" ry="0.8" className="ag-indigo-cheek" />
                <OrbitaEye cx={-2.6} side="left" face={face} />
                <OrbitaEye cx={2.6} side="right" face={face} />
              </g>
            </g>
            <ellipse cx="-2.9" cy="-4.7" rx="2.1" ry="0.95" className="ag-indigo-gloss" />
          </g>

          {/* Front half of the ring, and the moon while it is in front */}
          <g className="ag-indigo-ring" style={{ transform: `rotate(${tilt}deg)` }}>
            <circle r="15" fill="none" />
            <path d={`M${-RING_RX} 0 A${RING_RX} ${RING_RY} 0 0 0 ${RING_RX} 0`} className="ag-indigo-ring-front" />
            <g clipPath={`url(#indigo-front-${uid})`}>
              <Moon angle={angle} />
            </g>
          </g>
        </g>

        {face.vigilance === 'asleep' && (
          <g transform="translate(6.8 -10.4)">
            <path d={Z} className="ag-z ag-indigo-z" />
            <path d={Z} className="ag-z ag-z-2 ag-indigo-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
