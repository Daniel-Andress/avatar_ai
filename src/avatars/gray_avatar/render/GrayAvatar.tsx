import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './gray-avatar.css'

export const BURO_PALETTE = {
  light: '#cbd5e1',
  base: '#64748b',
  shade: '#334155',
  hair: '#334155',
  screen: '#0f172a',
  crt: '#2dd4bf',
  busy: '#f59e0b',
  tie: '#dc2626',
  knot: '#991b1b',
  wood: '#92400e'
} as const

const EYE_TRAVEL_X = 1.65
const EYE_TRAVEL_Y = 0.9
const Z = 'M0 0 h1.6 l-1.6 1.8 h1.6'
const CLOUD = 'M-1.6 0.6 a1.1 1.1 0 0 1 0.4 -2 a1.4 1.4 0 0 1 2.5 -0.2 a1 1 0 0 1 0.6 2.2 Z'

function BuroEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const { expression } = face
  if (face.blink || face.wink === side) {
    return (
      <g transform={`translate(${cx} 0.3)`}>
        <line x1={-1.5} y1={0} x2={1.5} y2={0} className="ag-gray-crt-line" />
      </g>
    )
  }
  if (expression === 'happy' || expression === 'proud') {
    return (
      <g transform={`translate(${cx} 0.3)`}>
        <path d="M-1.5 0.5 Q0 -1.0 1.5 0.5" className="ag-gray-crt-line" />
      </g>
    )
  }
  const glaring = face.activity === 'glare' || face.activity === 'steam'
  const ry = expression === 'surprised' ? 2.2 : expression === 'focused' ? 0.95 : expression === 'sleepy' ? 0.55 : 1.55
  const lid = glaring ? 1.1 : 0
  return (
    <g transform={`translate(${cx} 0.3)`}>
      <ellipse rx={1.65} ry={ry} className="ag-gray-crt" />
      {(expression === 'grumpy' || glaring) && (
        <>
          {/* Heavy, unimpressed office eyelid */}
          <rect x={-1.9} y={-2.4} width={3.8} height={2 + lid} className="ag-gray-lid" />
          <line
            x1={-1.7}
            y1={(side === 'left' ? -0.6 : -0.2) + lid}
            x2={1.7}
            y2={(side === 'left' ? -0.2 : -0.6) + lid}
            className="ag-gray-crt-line ag-gray-lid-line"
          />
        </>
      )}
    </g>
  )
}

function Mouth({ face }: { face: AvatarFace }): React.JSX.Element {
  const { expression, activity } = face
  if (face.speaking) return <rect x="-2" y="2.5" width="4" height="1.3" rx="0.5" className="ag-gray-crt ag-gray-talk" />
  if (activity === 'steam') return <path d="M-2.4 3.4 l0.8 -0.6 l0.8 0.6 l0.8 -0.6 l0.8 0.6 l0.8 -0.6 l0.8 0.6" className="ag-gray-crt-line ag-gray-thin" />
  if (activity === 'sigh' || expression === 'surprised') return <circle cx="0" cy="3.1" r="0.85" className="ag-gray-crt" />
  if (expression === 'proud' || expression === 'happy') return <path d="M-2.1 2.9 Q0 4.1 2.1 2.9" className="ag-gray-crt-line ag-gray-thin" />
  return <line x1="-2.4" y1="3.1" x2="2.4" y2="3.1" className="ag-gray-crt-line ag-gray-thin" />
}

/** Buro: an overworked, grumpy (but responsible) office bot. */
export function GrayAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Buro',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const { activity } = face
  const asleep = face.vigilance === 'asleep'

  return (
    <AvatarShell
      name="gray"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...BURO_PALETTE, ...palette }}
      label={label}
      className={className}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <linearGradient id={`gray-steel-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" className="ag-gray-stop-light" />
            <stop offset="50%" className="ag-gray-stop-base" />
            <stop offset="100%" className="ag-gray-stop-shade" />
          </linearGradient>
          <clipPath id={`gray-crt-clip-${uid}`}>
            <rect x="-6.9" y="-4.6" width="13.8" height="9.4" rx="2" />
          </clipPath>
        </defs>

        <ellipse cx="0" cy="12.8" rx="7" ry="0.8" className="ag-gray-shadow" />

        {face.working && <rect x="-11.8" y="-11.2" width="23.6" height="22.4" rx="5.5" className="ag-gray-tick-ring" />}

        <g className="ag-gray-figure">
          <g className="ag-gray-antenna">
            <line x1="0" y1="-7.8" x2="0" y2="-11.4" className="ag-gray-antenna-stem" />
            <circle cx="0" cy="-12" r="1.2" className="ag-gray-antenna-tip" />
          </g>

          <rect x="-9.2" y="-7.8" width="18.4" height="16.4" rx="3.4" fill={`url(#gray-steel-${uid})`} />
          <path d="M-6.4 -7.7 Q-2.0 -10.8 4.4 -8.2 Q1.5 -7.0 -4.8 -7.3 Z" className="ag-gray-hair" />

          {/* CRT screen */}
          <rect x="-6.9" y="-4.6" width="13.8" height="9.4" rx="2" className="ag-gray-screen-bg" />
          <g clipPath={`url(#gray-crt-clip-${uid})`} className="ag-gray-screen">
            <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
              <BuroEye cx={-3.0} side="left" face={face} />
              <BuroEye cx={3.0} side="right" face={face} />
            </g>
            <Mouth face={face} />
            {activity === 'flattered' && (
              <g>
                <rect x="-6" y="1.7" width="1.8" height="0.8" rx="0.4" className="ag-gray-blush" />
                <rect x="4.2" y="1.7" width="1.8" height="0.8" rx="0.4" className="ag-gray-blush" />
              </g>
            )}
          </g>

          {/* Crooked tiny red tie */}
          <g className="ag-gray-tie">
            <path d="M-1.0 8.5 L1.0 8.5 L1.5 11.4 L0.2 12.6 L-1.2 11.4 Z" className="ag-gray-tie-fill" />
            <rect x="-1.2" y="8.2" width="2.4" height="1.1" rx="0.4" className="ag-gray-knot" />
          </g>
        </g>

        {/* Asleep: slumped over its desk. */}
        {asleep && (
          <g className="ag-gray-desk">
            <rect x="-13" y="9.6" width="26" height="1.7" rx="0.5" className="ag-gray-wood" />
            <rect x="-11.5" y="11.3" width="1.2" height="2.4" className="ag-gray-wood-dark" />
            <rect x="10.3" y="11.3" width="1.2" height="2.4" className="ag-gray-wood-dark" />
            <rect x="-12" y="8.1" width="4" height="1.5" rx="0.2" className="ag-gray-paper" />
            <rect x="-11.6" y="7.1" width="3.6" height="1" rx="0.2" className="ag-gray-paper" />
          </g>
        )}

        {activity === 'files' && (
          <g key={`files-${face.activityId}`}>
            <g transform="translate(8.4 4.4)">
              <g className="ag-gray-briefcase">
                <rect x="-2.4" y="-1.8" width="4.8" height="3.6" rx="0.6" className="ag-gray-leather" />
                <path d="M-1.0 -1.8 L-1.0 -2.6 L1.0 -2.6 L1.0 -1.8" className="ag-gray-handle" />
                <rect x="-0.5" y="-0.3" width="1.0" height="0.8" className="ag-gray-clasp" />
              </g>
            </g>
            <g transform="translate(8.4 -1.8)">
              <g className="ag-gray-file">
                <rect x="-1.6" y="-2.1" width="3.2" height="4.2" rx="0.3" className="ag-gray-paper" />
                <line x1="-0.9" y1="-0.8" x2="0.9" y2="-0.8" className="ag-gray-ink" />
                <line x1="-0.9" y1="0.3" x2="0.6" y2="0.3" className="ag-gray-ink" />
              </g>
            </g>
            <g transform="translate(-9.5 -1.4)">
              <g className="ag-gray-file ag-gray-file-2">
                <rect x="-1.4" y="-1.9" width="2.8" height="3.8" rx="0.3" className="ag-gray-paper" />
                <line x1="-0.8" y1="-0.6" x2="0.8" y2="-0.6" className="ag-gray-ink" />
              </g>
            </g>
          </g>
        )}

        {activity === 'watch' && (
          <g transform="translate(-10.6 3.4)">
            <g key={`watch-${face.activityId}`} className="ag-gray-watch">
              <rect x="-0.9" y="-3.6" width="1.8" height="7.2" rx="0.6" className="ag-gray-strap" />
              <circle r="2.1" className="ag-gray-watch-face" />
              <g className="ag-gray-watch-hand">
                <circle r="1.6" fill="none" />
                <line x1="0" y1="0" x2="0" y2="-1.45" className="ag-gray-hand" />
              </g>
              <line x1="0" y1="0" x2="0.9" y2="0.3" className="ag-gray-hand" />
            </g>
          </g>
        )}

        {activity === 'coffee' && (
          <g transform="translate(10.2 6.4)">
            <g key={`coffee-${face.activityId}`} className="ag-gray-mug">
              <path d="M-1.8 -2.2 H1.8 L1.5 1.8 Q1.4 2.4 0.8 2.4 H-0.8 Q-1.4 2.4 -1.5 1.8 Z" className="ag-gray-mug-body" />
              <path d="M1.7 -1.2 Q3 -1.2 2.9 0 Q2.8 1 1.55 0.9" className="ag-gray-mug-handle" />
              <path d="M-0.7 -3 q-0.6 -0.8 0 -1.6 q0.6 -0.8 0 -1.6" className="ag-gray-steam-line" />
              <path d="M0.7 -3 q-0.6 -0.8 0 -1.6 q0.6 -0.8 0 -1.6" className="ag-gray-steam-line ag-gray-steam-line-2" />
            </g>
          </g>
        )}

        {activity === 'stamp' && (
          <g key={`stamp-${face.activityId}`} transform="translate(10 7.6)">
            <rect x="-2.2" y="-1.4" width="4.4" height="3" rx="0.2" className="ag-gray-paper ag-gray-slide-in" />
            <rect x="-1.3" y="-0.75" width="2.6" height="1.6" rx="0.2" className="ag-gray-stamp-mark" />
            <g className="ag-gray-stamp">
              <rect x="-1.5" y="-3.4" width="3" height="1" rx="0.2" className="ag-gray-stamp-base" />
              <rect x="-0.4" y="-5.6" width="0.8" height="2.2" className="ag-gray-stamp-stem" />
              <circle cx="0" cy="-6.2" r="1" className="ag-gray-stamp-knob" />
            </g>
          </g>
        )}

        {activity === 'sigh' && (
          <g transform="translate(7.6 3.2)">
            <g key={`sigh-${face.activityId}`} className="ag-gray-breath">
              <path d={CLOUD} className="ag-gray-cloud" />
            </g>
          </g>
        )}

        {activity === 'steam' && (
          <g key={`steam-${face.activityId}`}>
            <g transform="translate(-5.4 -10.4)">
              <path d={CLOUD} className="ag-gray-cloud ag-gray-puff" />
            </g>
            <g transform="translate(5.6 -10.8) scale(-1 1)">
              <path d={CLOUD} className="ag-gray-cloud ag-gray-puff ag-gray-puff-2" />
            </g>
          </g>
        )}

        {asleep && (
          <g transform="translate(6 -12.6)">
            <path d={Z} className="ag-z ag-gray-z" />
            <path d={Z} className="ag-z ag-z-2 ag-gray-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
