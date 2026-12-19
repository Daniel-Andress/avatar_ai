import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './cyan-avatar.css'

export const NUBE_PALETTE = {
  light: '#f0f9ff',
  base: '#7dd3fc',
  shade: '#0ea5e9',
  ink: '#0c4a6e',
  accent: '#0284c7',
  cheek: '#38bdf8'
} as const

const EYE_TRAVEL_X = 1.75
const EYE_TRAVEL_Y = 1.1
const CLOUD =
  'M-6.4 7.8 C-10.2 7.8 -12.0 4.8 -11.0 1.8 C-11.8 -1.4 -9.4 -4.8 -6.2 -4.6 C-4.8 -8.8 1.2 -10.2 4.6 -6.8 C8.4 -7.0 11.4 -3.6 10.6 0.2 C12.4 2.8 10.6 7.8 6.4 7.8 Z'
const DROP = 'M0 0 C0.5 0.8 0.6 1.3 0 1.6 C-0.6 1.3 -0.5 0.8 0 0 Z'
const Z = 'M0 0 h1.6 l-1.6 1.8 h1.6'

function NubeEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const closed = face.blink || face.wink === side
  const e = face.expression
  if (closed || e === 'sleepy') {
    return (
      <g transform={`translate(${cx} 0.6)`}>
        <path d="M-1.5 0 Q0 1.0 1.5 0" className="ag-cyan-stroke" />
      </g>
    )
  }
  if (e === 'happy' || e === 'proud') {
    return (
      <g transform={`translate(${cx} 0.6)`}>
        <path d="M-1.5 0.6 Q0 -1.3 1.5 0.6" className="ag-cyan-stroke ag-cyan-stroke-bold" />
      </g>
    )
  }
  if (e === 'grumpy') {
    return (
      <g transform={`translate(${cx} 0.6)`}>
        <ellipse rx="1.35" ry="1.05" className="ag-cyan-ink" />
        <path d={side === 'left' ? 'M-1.8 -1.5 L1.4 -0.6' : 'M-1.4 -0.6 L1.8 -1.5'} className="ag-cyan-stroke" />
      </g>
    )
  }
  const ry = e === 'surprised' ? 2.1 : e === 'focused' ? 1.15 : 1.6
  return (
    <g transform={`translate(${cx} 0.6)`}>
      <ellipse rx={e === 'surprised' ? 1.7 : 1.4} ry={ry} className="ag-cyan-ink" />
      <circle cx={-0.38} cy={-0.45} r={0.5} fill="#fff" />
    </g>
  )
}

function Mouth({ face }: { face: AvatarFace }): React.JSX.Element {
  if (face.activity === 'yawn') return <ellipse cx="0" cy="3.4" rx="1.1" ry="1.3" className="ag-cyan-yawn" />
  if (face.speaking) return <ellipse cx="0" cy="3.2" rx="0.95" ry="0.75" className="ag-cyan-talk" />
  if (face.expression === 'surprised') return <circle cx="0" cy="3.2" r="0.85" className="ag-cyan-ink" />
  if (face.expression === 'sleepy') return <circle cx="0" cy="3.1" r="0.55" className="ag-cyan-ink ag-cyan-dim" />
  if (face.expression === 'grumpy') return <path d="M-1.3 3.6 Q0 2.7 1.3 3.6" className="ag-cyan-stroke" />
  return <path d="M-1.4 3.0 Q0 4.1 1.4 3.0" className="ag-cyan-stroke" />
}

/** Nube: a sleepy, dreamy cloud. */
export function CyanAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Nube',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const activity = face.activity
  const bubbles = activity === 'dream' || activity === 'think'
  const asleep = face.vigilance === 'asleep'

  return (
    <AvatarShell
      name="cyan"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...NUBE_PALETTE, ...palette }}
      label={label}
      className={className}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <linearGradient id={`cyan-cloud-${uid}`} x1="25%" y1="0%" x2="75%" y2="100%">
            <stop offset="0%" className="ag-cyan-stop-light" />
            <stop offset="52%" className="ag-cyan-stop-base" />
            <stop offset="100%" className="ag-cyan-stop-shade" />
          </linearGradient>
        </defs>

        {activity === 'rainbow' && (
          <g key={`rainbow-${face.activityId}`} className="ag-cyan-rainbow">
            <path d="M-12.6 5 A12.6 12.6 0 0 1 12.6 5" pathLength={1} className="ag-cyan-band ag-cyan-band-1" />
            <path d="M-11.5 5 A11.5 11.5 0 0 1 11.5 5" pathLength={1} className="ag-cyan-band ag-cyan-band-2" />
            <path d="M-10.4 5 A10.4 10.4 0 0 1 10.4 5" pathLength={1} className="ag-cyan-band ag-cyan-band-3" />
          </g>
        )}

        <ellipse cx="0" cy="11.2" rx="7.5" ry="0.95" className="ag-cyan-shadow" />

        <g className="ag-cyan-figure">
          <path d={CLOUD} fill={`url(#cyan-cloud-${uid})`} />
          <ellipse cx="-4.2" cy="-3.2" rx="2.4" ry="0.95" transform="rotate(-24 -4.2 -3.2)" className="ag-cyan-gloss" />
          <ellipse cx="1.6" cy="-6.6" rx="1.5" ry="0.6" transform="rotate(-12 1.6 -6.6)" className="ag-cyan-gloss" />

          <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
            <ellipse cx="-4.7" cy="2.6" rx="1.45" ry="0.8" className="ag-cyan-cheek" />
            <ellipse cx="4.7" cy="2.6" rx="1.45" ry="0.8" className="ag-cyan-cheek" />
            <NubeEye cx={-3.0} side="left" face={face} />
            <NubeEye cx={3.0} side="right" face={face} />
            <Mouth face={face} />
            {activity === 'snore' && (
              <circle key={`snore-${face.activityId}`} cx="2.1" cy="4.2" r="0.95" className="ag-cyan-snore" />
            )}
          </g>
        </g>

        {activity === 'rain' && (
          <g key={`rain-${face.activityId}`}>
            {[-6.4, -3, 0.6, 4, 7.2].map((x, i) => (
              <g key={x} transform={`translate(${x} 8.4)`}>
                <path d={DROP} className={`ag-cyan-drop ag-cyan-drop-${i % 3}`} />
              </g>
            ))}
          </g>
        )}

        {bubbles && (
          <g key={`bubbles-${face.activityId}`}>
            <circle cx="7.4" cy="-6.2" r="1.05" className="ag-cyan-bubble" />
            <circle cx="9.6" cy="-8.8" r="1.7" className="ag-cyan-bubble ag-cyan-bubble-2" />
            {activity === 'dream' && (
              <g transform="translate(9.6 -8.8)">
                <path
                  d="M0 -1 L0.28 -0.3 L1 0 L0.28 0.3 L0 1 L-0.28 0.3 L-1 0 L-0.28 -0.3 Z"
                  className="ag-cyan-dream-star"
                />
              </g>
            )}
          </g>
        )}

        {asleep && (
          <g transform="translate(6.4 -8.2)">
            <path d={Z} className="ag-z ag-cyan-z" />
            <path d={Z} className="ag-z ag-z-2 ag-cyan-z" />
            <path d={Z} className="ag-z ag-z-3 ag-cyan-z" />
          </g>
        )}

        {activity === 'startle' && (
          <g key={`startle-${face.activityId}`} transform="translate(6 -7.6)">
            <path d={Z} className="ag-cyan-z ag-cyan-scatter ag-cyan-scatter-1" />
            <path d={Z} className="ag-cyan-z ag-cyan-scatter ag-cyan-scatter-2" />
            <path d={Z} className="ag-cyan-z ag-cyan-scatter ag-cyan-scatter-3" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
