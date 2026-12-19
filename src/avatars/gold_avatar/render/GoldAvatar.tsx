import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './gold-avatar.css'

export const SUNNY_PALETTE = {
  light: '#fef08a',
  base: '#fbbf24',
  shade: '#d97706',
  crown: '#f59e0b',
  ray: '#fcd34d',
  eye: '#78350f',
  blush: '#ea580c',
  star: '#fef08a',
  dusk: '#ea580c'
} as const

const EYE_TRAVEL_X = 2.0
const EYE_TRAVEL_Y = 1.4
const Z = 'M0 0 h1.6 l-1.6 1.8 h1.6'
const STAR = 'M0 -1.4 L0.42 -0.42 L1.4 0 L0.42 0.42 L0 1.4 L-0.42 0.42 L-1.4 0 L-0.42 -0.42 Z'
const RAY_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]
const MAX_COMBO = 5

function SunnyEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const { expression } = face
  if (face.blink || face.wink === side) {
    return (
      <g transform={`translate(${cx} 0.2)`}>
        <path d="M-1.6 0.2 Q0 1.0 1.6 0.2" className="ag-gold-line" />
      </g>
    )
  }
  if (expression === 'happy' || expression === 'proud' || face.activity === 'glow' || face.activity === 'clap') {
    return (
      <g transform={`translate(${cx} 0.2)`}>
        <path d="M-1.7 0.7 Q0 -1.6 1.7 0.7" className="ag-gold-line ag-gold-line-bold" />
      </g>
    )
  }
  const ry = expression === 'surprised' ? 2.2 : expression === 'focused' ? 1.25 : expression === 'sleepy' ? 0.7 : 1.85
  return (
    <g transform={`translate(${cx} 0.2)`}>
      <ellipse rx={expression === 'surprised' ? 1.85 : 1.55} ry={ry} className="ag-gold-iris" />
      {expression !== 'sleepy' && (
        <>
          <circle cx={-0.4 + face.gaze.x * 0.3} cy={-0.55 + face.gaze.y * 0.3} r={0.58} className="ag-gold-sparkle" />
          <circle cx={0.45 + face.gaze.x * 0.3} cy={0.5 + face.gaze.y * 0.3} r={0.25} className="ag-gold-sparkle-2" />
        </>
      )}
      {face.activity === 'sulk' && <path d={side === 'left' ? 'M-1.8 -2 L1.6 -2.6' : 'M-1.6 -2.6 L1.8 -2'} className="ag-gold-line ag-gold-brow" />}
    </g>
  )
}

function Mouth({ face }: { face: AvatarFace }): React.JSX.Element {
  const { expression, activity } = face
  if (face.speaking) return <ellipse cx="0" cy="3.6" rx="1.4" ry="1" className="ag-gold-mouth ag-gold-talk" />
  if (activity === 'sulk') return <path d="M-1.6 4.2 Q0 3 1.6 4.2" className="ag-gold-line" />
  if (activity === 'overheat') return <path d="M-2 3.6 Q-1 2.8 0 3.6 Q1 4.4 2 3.6" className="ag-gold-line" />
  if (expression === 'proud' || activity === 'wave' || activity === 'clap' || activity?.startsWith('combo')) {
    return <path d="M-2.2 2.8 Q0 5.5 2.2 2.8 Z" className="ag-gold-mouth" />
  }
  if (expression === 'surprised') return <circle cx="0" cy="3.4" r="0.95" className="ag-gold-mouth" />
  return <path d="M-1.9 2.9 Q0 4.6 1.9 2.9" className="ag-gold-line" />
}

/** Stars popping in an arc above the head: one per poke in the combo. */
function ComboStars({ count }: { count: number }): React.JSX.Element {
  const spread = 26
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const angle = ((i - (count - 1) / 2) * spread * Math.PI) / 180
        return (
          <g key={i} transform={`translate(${(13 * Math.sin(angle)).toFixed(2)} ${(-12.4 * Math.cos(angle) + 0.6).toFixed(2)})`}>
            <path d={STAR} className={`ag-gold-combo-star${i === count - 1 ? ' ag-gold-combo-new' : ''}`} />
          </g>
        )
      })}
    </g>
  )
}

/** Sunny: a radiant optimist with a solar crown. */
export function GoldAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Sunny',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const { activity } = face
  const asleep = face.vigilance === 'asleep'
  const horizon = asleep || activity === 'sunrise'
  const combo = activity?.startsWith('combo-') ? Math.min(MAX_COMBO, Number(activity.slice(6)) || 1) : 0
  const handSide = face.facing

  return (
    <AvatarShell
      name="gold"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...SUNNY_PALETTE, ...palette }}
      label={label}
      className={[combo > 0 && 'ag-gold-combo', className].filter(Boolean).join(' ')}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <radialGradient id={`gold-skin-${uid}`} cx="38%" cy="30%" r="74%">
            <stop offset="0%" className="ag-gold-stop-light" />
            <stop offset="52%" className="ag-gold-stop-base" />
            <stop offset="100%" className="ag-gold-stop-shade" />
          </radialGradient>
          <clipPath id={`gold-horizon-${uid}`}>
            <rect x="-15" y="-15" width="30" height="24.6" />
          </clipPath>
        </defs>

        {!horizon && <ellipse cx="0" cy="11.4" rx="7.4" ry="0.9" className="ag-gold-shadow" />}

        {face.working && <circle r="13.2" className="ag-gold-ray-halo" />}

        {activity === 'twinkle' && (
          <g transform="translate(-10 -9.5) scale(0.8)">
            <path d={STAR} className="ag-gold-evening-star" />
          </g>
        )}

        <g clipPath={horizon ? `url(#gold-horizon-${uid})` : undefined}>
          <g className="ag-gold-figure">
            {/* Sun rays (always turning slowly) */}
            <g className="ag-gold-rays">
              <circle r="12.8" fill="none" />
              {RAY_ANGLES.map((angle) => (
                <path key={angle} d="M-1.05 -10.1 L0 -12.7 L1.05 -10.1 Z" transform={`rotate(${angle})`} className="ag-gold-ray" />
              ))}
            </g>

            {/* Crown-like spiky sun hair */}
            <path d="M-5.2 -7.4 L-6.2 -11.4 L-2.4 -9.0 L0 -13.0 L2.4 -9.0 L6.2 -11.4 L5.2 -7.4 Z" className="ag-gold-crown" />

            <circle r="9.3" fill={`url(#gold-skin-${uid})`} />
            <circle r="9.3" className="ag-gold-tint" />

            <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
              <ellipse cx="-4.8" cy="2.5" rx="1.5" ry="0.85" className="ag-gold-cheek" />
              <ellipse cx="4.8" cy="2.5" rx="1.5" ry="0.85" className="ag-gold-cheek" />
              <SunnyEye cx={-3.0} side="left" face={face} />
              <SunnyEye cx={3.0} side="right" face={face} />
              <Mouth face={face} />
            </g>

            {activity === 'clap' && (
              <g key={`clap-${face.activityId}`}>
                <g transform="translate(-8.6 6.6)">
                  <circle r="1.55" className="ag-gold-hand ag-gold-clap-l" />
                </g>
                <g transform="translate(8.6 6.6)">
                  <circle r="1.55" className="ag-gold-hand ag-gold-clap-r" />
                </g>
                <path d="M0 4 v-1.1 M-1.6 4.5 l-0.8 -0.8 M1.6 4.5 l0.8 -0.8" className="ag-gold-clap-burst" />
              </g>
            )}

            {activity === 'wave' && (
              <g transform={`translate(${handSide * 10} 2.5)`}>
                <g key={`wave-${face.activityId}`} className="ag-gold-wave">
                  <circle r="1.55" className="ag-gold-hand" />
                </g>
              </g>
            )}
          </g>
        </g>

        {horizon && (
          <g className="ag-gold-sea">
            <path d="M-13.5 9.6 H13.5" className="ag-gold-horizon" />
            <path d="M-5 11 h3.4 M2 11 h3.2 M-2.4 12.3 h4.6" className="ag-gold-reflection" />
          </g>
        )}

        {activity === 'burst' && (
          <g key={`burst-${face.activityId}`}>
            {[
              [-10.3, -5.3, 1, 0],
              [11.1, -6.4, 0.85, 0.15],
              [-10, 7.5, 0.8, 0.28],
              [11.1, 7.1, 0.85, 0.05],
              [0, -14, 0.7, 0.38]
            ].map(([x, y, s, delay], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                <path
                  d={STAR}
                  className={`ag-gold-star ag-gold-star-${i % 3}`}
                  style={{ animationDelay: `calc(${delay}s * var(--ag-duration-scale, 1))` }}
                />
              </g>
            ))}
          </g>
        )}

        {combo > 0 && <ComboStars count={combo} />}

        {asleep && (
          <g transform="translate(7.6 -12.4)">
            <path d={Z} className="ag-z ag-gold-z" />
            <path d={Z} className="ag-z ag-z-2 ag-gold-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
