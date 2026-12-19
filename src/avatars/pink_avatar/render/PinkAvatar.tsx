import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './pink-avatar.css'

export const BLOSSOM_PALETTE = {
  light: '#fbcfe8',
  base: '#f472b6',
  shade: '#db2777',
  hair: '#be185d',
  bangs: '#9d174d',
  eye: '#831843',
  blush: '#f43f5e',
  petal: '#fecdd3',
  heart: '#e11d48'
} as const

const EYE_TRAVEL_X = 1.8
const EYE_TRAVEL_Y = 1.3
const Z = 'M0 0 h1.6 l-1.6 1.8 h1.6'
const HEART = 'M0 1 C-2 -0.4 -1.2 -2 0 -1 C1.2 -2 2 -0.4 0 1 Z'
const PETAL = 'M0 0 C-1.2 -1.2 0.8 -2.4 1.4 -0.8 C2 0.4 1 1 0 0 Z'

/** Eyes closed in a happy arc. */
const BLISSFUL = new Set(['giggle', 'hum', 'bloom', 'dance'])
/** Heart-shaped eyes. */
const SMITTEN = new Set(['hearts', 'daydream'])

function BlossomEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const { expression, activity } = face
  if (activity && SMITTEN.has(activity) && !face.blink) {
    return (
      <g transform={`translate(${cx} 0.3) scale(0.95)`}>
        <path d={HEART} className="ag-pink-heart-eye" />
      </g>
    )
  }
  if (face.vigilance === 'asleep' || face.blink || face.wink === side) {
    return (
      <g transform={`translate(${cx} 0.4)`}>
        <path d="M-1.5 0.2 Q0 1.0 1.5 0.2" className="ag-pink-lash" />
      </g>
    )
  }
  if ((activity && BLISSFUL.has(activity)) || expression === 'happy' || expression === 'proud') {
    return (
      <g transform={`translate(${cx} 0.4)`}>
        <path d="M-1.6 0.6 Q0 -1.4 1.6 0.6" className="ag-pink-arc" />
      </g>
    )
  }
  const ry = expression === 'surprised' ? 2.25 : expression === 'focused' ? 1.35 : expression === 'sleepy' ? 0.7 : 1.9
  return (
    <g transform={`translate(${cx} 0.4)`}>
      <ellipse rx={expression === 'surprised' ? 1.9 : 1.65} ry={ry} className="ag-pink-iris" />
      {expression !== 'sleepy' && (
        <>
          <circle cx={-0.45 + face.gaze.x * 0.35} cy={-0.55 + face.gaze.y * 0.3} r={0.62} className="ag-pink-sparkle" />
          <circle cx={0.45 + face.gaze.x * 0.35} cy={0.45 + face.gaze.y * 0.3} r={0.28} className="ag-pink-sparkle-2" />
        </>
      )}
      {expression === 'grumpy' && (
        <path d={side === 'left' ? 'M-2 -1.5 L1.8 -0.7' : 'M-1.8 -0.7 L2 -1.5'} className="ag-pink-brow" />
      )}
    </g>
  )
}

function Mouth({ face }: { face: AvatarFace }): React.JSX.Element {
  const { expression, activity } = face
  if (face.speaking) return <ellipse cx="0" cy="3.6" rx="1.15" ry="0.85" className="ag-pink-mouth-open ag-pink-talk" />
  if (activity === 'giggle') return <path d="M-1.5 3 Q0 3.1 1.5 3 Q1.1 5 0 5 Q-1.1 5 -1.5 3 Z" className="ag-pink-mouth-open" />
  if (activity === 'pout' || expression === 'grumpy') return <ellipse cx="0" cy="3.7" rx="0.55" ry="0.45" className="ag-pink-mouth-open" />
  if (activity === 'shy') return <path d="M-1.2 3.6 Q-0.6 3.1 0 3.6 Q0.6 4.1 1.2 3.6" className="ag-pink-smile" />
  if (expression === 'surprised') return <circle cx="0" cy="3.5" r="0.85" className="ag-pink-mouth-open" />
  return <path d="M-1.5 3.1 Q0 4.5 1.5 3.1" className="ag-pink-smile" />
}

function Note({ x, delay }: { x: number; delay: number }): React.JSX.Element {
  return (
    <g transform={`translate(${x} -9)`}>
      <g className="ag-pink-note" style={{ animationDelay: `calc(${delay}s * var(--ag-duration-scale, 1))` }}>
        <ellipse cx="0" cy="0" rx="0.75" ry="0.55" transform="rotate(-20)" className="ag-pink-note-head" />
        <path d="M0.62 -0.1 V-2.6 Q1.8 -2.2 1.7 -1.2" className="ag-pink-note-stem" />
      </g>
    </g>
  )
}

/** Blossom: a sweet, shy sakura spirit. */
export function PinkAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Blossom',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const { activity } = face
  const blushing =
    activity === 'blossom' || activity === 'shy' || activity === 'hearts' || face.expression === 'happy' || face.expression === 'proud'

  return (
    <AvatarShell
      name="pink"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...BLOSSOM_PALETTE, ...palette }}
      label={label}
      className={[blushing && 'ag-pink-blush', className].filter(Boolean).join(' ')}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <radialGradient id={`pink-skin-${uid}`} cx="38%" cy="32%" r="72%">
            <stop offset="0%" className="ag-pink-stop-light" />
            <stop offset="55%" className="ag-pink-stop-base" />
            <stop offset="100%" className="ag-pink-stop-shade" />
          </radialGradient>
        </defs>

        <ellipse cx="0" cy="10.6" rx="7.6" ry="0.9" className="ag-pink-shadow" />

        {face.working && <circle r="13.2" className="ag-pink-halo" />}

        <g className="ag-pink-figure">
          {/* Twin space buns */}
          <circle cx="-7.2" cy="-7.6" r="3.1" className="ag-pink-bun" />
          <circle cx="7.2" cy="-7.6" r="3.1" className="ag-pink-bun" />
          <circle cx="-7.6" cy="-8.2" r="0.9" className="ag-pink-bun-shine" />
          <circle cx="6.8" cy="-8.2" r="0.9" className="ag-pink-bun-shine" />

          <rect x="-9.4" y="-8.6" width="18.8" height="17.8" rx="8.8" fill={`url(#pink-skin-${uid})`} />
          <path
            d="M-8.8 -2.8 Q-8.4 -9.2 0 -9.0 Q8.4 -9.2 8.8 -2.8 Q5.4 -6.0 1.2 -4.2 Q0 -5.6 -0.8 -4.2 Q-4.6 -6.2 -8.8 -2.8 Z"
            className="ag-pink-bangs"
          />

          {/* Sakura on the right bun: opens, closes at night, blooms when it's happy. */}
          <g transform="translate(9.3 -9.8)">
            <g className="ag-pink-flower">
              <circle r="2.2" fill="none" />
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse key={angle} cx="0" cy="-1.05" rx="0.78" ry="1.1" transform={`rotate(${angle})`} className="ag-pink-flower-petal" />
              ))}
              <circle r="0.55" className="ag-pink-flower-heart" />
            </g>
          </g>

          <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
            <g className="ag-pink-cheeks">
              <ellipse cx="-4.8" cy="2.6" rx="1.65" ry="0.95" className="ag-pink-cheek" />
              <ellipse cx="4.8" cy="2.6" rx="1.65" ry="0.95" className="ag-pink-cheek" />
              <path d="M-5.6 2.9 l0.5 -0.8 M-4.7 2.9 l0.5 -0.8 M3.9 2.9 l0.5 -0.8 M4.8 2.9 l0.5 -0.8" className="ag-pink-blush-lines" />
            </g>
            <BlossomEye cx={-3.1} side="left" face={face} />
            <BlossomEye cx={3.1} side="right" face={face} />
            <Mouth face={face} />
          </g>
        </g>

        {activity === 'blossom' && (
          <g key={`petals-${face.activityId}`}>
            {[
              [-8, 0, 0],
              [-2, -1, 0.2],
              [5, 0, 0.36],
              [9, -2, 0.52],
              [1.5, -2.6, 0.68]
            ].map(([x, y, delay], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <path
                  d={PETAL}
                  className={`ag-pink-petal ag-pink-petal-${i % 3}`}
                  style={{ animationDelay: `calc(${delay}s * var(--ag-duration-scale, 1))` }}
                />
              </g>
            ))}
          </g>
        )}

        {activity === 'hearts' && (
          <g key={`hearts-${face.activityId}`}>
            {[
              [-6.5, -4, 0, 0.8],
              [6.8, -5, 0.35, 1],
              [0.5, -9.5, 0.7, 0.7]
            ].map(([x, y, delay, scale], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
                <path d={HEART} className="ag-pink-heart" style={{ animationDelay: `calc(${delay}s * var(--ag-duration-scale, 1))` }} />
              </g>
            ))}
          </g>
        )}

        {activity === 'daydream' && (
          <g transform="translate(8.2 -11.2) scale(0.65)">
            <path d={HEART} className="ag-pink-heart ag-pink-heart-float" />
          </g>
        )}

        {(activity === 'hum' || activity === 'dance') && (
          <g key={`notes-${face.activityId}`}>
            <Note x={-8.4} delay={0} />
            <Note x={8.6} delay={0.6} />
            <Note x={-2} delay={1.2} />
          </g>
        )}

        {face.vigilance === 'asleep' && (
          <g transform="translate(-10.6 -11.4)">
            <path d={Z} className="ag-z ag-pink-z" />
            <path d={Z} className="ag-z ag-z-2 ag-pink-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
