import { useId, type CSSProperties } from 'react'
import type { AvatarFace, AvatarRenderProps, Expression } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './pearl-avatar.css'

export const ECO_PALETTE = {
  light: '#ffffff',
  base: '#e6ebf3',
  shade: '#aeb9cc',
  eye: '#1e293b',
  wave: '#06b6d4',
  wave2: '#8b5cf6',
  glow: '#f0abfc'
} as const

const EYE_TRAVEL_X = 1.9
const EYE_TRAVEL_Y = 1.3
const FLOOR = 11.4
const VOICE_Y = 3.3
const Z = 'M0 0 h1.6 l-1.6 1.8 h1.6'
const NOTE_STEM = 'M0.82 -0.25 V-3.6 q1.4 0.5 1.7 1.7'

/** A sine wave from x = -16 to 16 with the given wavelength (one unit of amplitude). */
function sine(wavelength: number): string {
  const half = wavelength / 2
  let d = 'M-16 0'
  for (let x = -16; x < 16; x += half) {
    const up = Math.round((x + 16) / half) % 2 === 0 ? -1 : 1
    d += ` q${half / 2} ${up * 1.3} ${half} 0`
  }
  return d
}

const WAVES = { low: 6, mid: 4, high: 2.4 } as const
const WAVE_PATHS = { low: sine(WAVES.low), mid: sine(WAVES.mid), high: sine(WAVES.high) }

/** A scrolling sine; it scrolls by exactly one wavelength so the loop is seamless. */
function Wave({ kind, className }: { kind: keyof typeof WAVES; className?: string }): React.JSX.Element {
  return (
    <path
      d={WAVE_PATHS[kind]}
      className={`ag-pearl-line ag-pearl-scroll${className ? ` ${className}` : ''}`}
      style={{ '--ag-wl': `${WAVES[kind]}px` } as CSSProperties}
    />
  )
}
/** Noise for static and feedback, and a single blip. */
const NOISE = 'M-16 0 l1 -0.6 l0.8 1.3 l0.9 -1.6 l0.7 0.9 l1 -0.3 l0.6 1.5 l1 -1.9 l0.8 1.2 l0.9 -0.4 l0.7 1.6 l1 -1.8 l0.8 0.7 l0.9 0.5 l0.7 -1.4 l1 1.7 l0.8 -1.1 l0.9 -0.5 l0.7 1.3 l1 -1.6 l0.8 0.9 l0.9 0.6 l0.7 -1.7 l1 1.4 l0.8 -0.6 l0.9 -0.7 l0.7 1.5 l1 -1.2 l0.8 0.8 l0.9 -0.6 l0.7 0.4 l1 0'
const BLIP = 'M-16 0 H-1.6 L-0.8 -2.2 L0 1.8 L0.8 -0.9 L1.4 0 H16'
const BARS = [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2]

const EYE_RY: Record<Exclude<Expression, 'happy' | 'proud'>, number> = {
  normal: 1.45,
  surprised: 1.85,
  focused: 0.85,
  sleepy: 0.5,
  nervous: 1.2,
  grumpy: 0.95
}

function EcoEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const { expression, activity } = face
  const closed = face.blink || face.wink === side || face.vigilance === 'asleep'
  const smile = expression === 'happy' || expression === 'proud' || activity === 'hum' || activity === 'purr'
  if (smile && !closed) {
    return <path d={`M${cx - 1.15} -2.1 Q${cx} -3.7 ${cx + 1.15} -2.1`} className="ag-pearl-eye-line" />
  }
  const rx = expression === 'surprised' ? 1.15 : expression === 'nervous' ? 0.8 : 0.95
  const ry = EYE_RY[expression as keyof typeof EYE_RY] ?? EYE_RY.normal
  return (
    <g transform={`translate(${cx} -2.6)`}>
      <g className="ag-eye" style={{ transform: `scaleY(${closed ? 0.14 : 1})` }}>
        {expression === 'grumpy' && !closed ? (
          // A lid slanting down towards the middle.
          <path d={side === 'left' ? 'M-1.05 -0.75 L1.05 0 A1.05 1.05 0 0 1 -1.05 -0.75 Z' : 'M1.05 -0.75 L-1.05 0 A1.05 1.05 0 0 0 1.05 -0.75 Z'} className="ag-pearl-eye" />
        ) : (
          <ellipse rx={rx} ry={ry} className="ag-pearl-eye" />
        )}
      </g>
    </g>
  )
}

/** Which line its voice draws right now. */
function voiceFor(face: AvatarFace): 'wave' | 'bars' | 'noise' | 'blip' | 'tune' | 'mute' {
  const { activity } = face
  if (activity === 'mute') return 'mute'
  if (activity === 'static' || activity === 'feedback') return 'noise'
  if (activity === 'blip' || activity === 'chime') return 'blip'
  if (activity === 'tune') return 'tune'
  if (face.speaking && face.vigilance !== 'asleep') return 'bars'
  return 'wave'
}

/** Eco: a calm, attentive and musical pearl that speaks in waveforms. */
export function PearlAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Eco',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const ex = face.gaze.x * EYE_TRAVEL_X
  const ey = face.gaze.y * EYE_TRAVEL_Y
  const { activity } = face
  const voice = voiceFor(face)
  const ringing = activity === 'chime' || activity === 'feedback'

  return (
    <AvatarShell
      name="pearl"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...ECO_PALETTE, ...palette }}
      label={label}
      className={className}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <radialGradient id={`pearl-skin-${uid}`} cx="36%" cy="30%" r="78%">
            <stop offset="0%" className="ag-pearl-stop-light" />
            <stop offset="55%" className="ag-pearl-stop-base" />
            <stop offset="100%" className="ag-pearl-stop-shade" />
          </radialGradient>
          <linearGradient id={`pearl-sheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" className="ag-pearl-stop-wave" />
            <stop offset="50%" className="ag-pearl-stop-wave2" />
            <stop offset="100%" className="ag-pearl-stop-glow" />
          </linearGradient>
          <linearGradient id={`pearl-fade-${uid}`} x1="-6.5" y1="0" x2="6.5" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="22%" stopColor="white" stopOpacity="1" />
            <stop offset="78%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id={`pearl-voice-${uid}`} maskUnits="userSpaceOnUse" x="-7" y="-4" width="14" height="8">
            <rect x="-6.5" y="-4" width="13" height="8" fill={`url(#pearl-fade-${uid})`} />
          </mask>
        </defs>

        <ellipse cx="0" cy={FLOOR} rx="7.4" ry="0.9" className="ag-pearl-shadow" />

        {ringing && (
          <g key={`rings-${face.activityId}`}>
            {[0, 1, 2].map((i) => (
              <circle key={i} r="9.8" cy="0.4" className={`ag-pearl-ring ag-pearl-ring-${i}`} />
            ))}
          </g>
        )}
        {activity === 'echo' && (
          <g key={`echo-${face.activityId}`}>
            <circle r="9.8" cy="0.4" className="ag-pearl-echo" />
            <circle r="9.8" cy="0.4" className="ag-pearl-echo ag-pearl-echo-2" />
          </g>
        )}
        {face.working && <circle r="12.4" cy="0.4" className="ag-pearl-loader" pathLength={100} />}

        <g className="ag-pearl-figure">
          <circle r="9.6" cy="0.4" fill={`url(#pearl-skin-${uid})`} />
          <circle r="8.7" cy="0.4" className="ag-pearl-sheen" stroke={`url(#pearl-sheen-${uid})`} pathLength={100} />
          <path d="M-5.2 -4.6 Q-3.6 -6.9 -1.1 -7.5" className="ag-pearl-gloss" />

          <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
            <ellipse cx="-5.3" cy="0.4" rx="1.4" ry="0.75" className="ag-pearl-cheek" />
            <ellipse cx="5.3" cy="0.4" rx="1.4" ry="0.75" className="ag-pearl-cheek" />
            <EcoEye cx={-3.1} side="left" face={face} />
            <EcoEye cx={3.1} side="right" face={face} />
          </g>

          <g transform={`translate(0 ${VOICE_Y})`} mask={`url(#pearl-voice-${uid})`}>
            {voice === 'bars' ? (
              BARS.map((x, i) => <rect key={x} x={x - 0.4} y={-1.6} width="0.8" height="3.2" rx="0.4" className={`ag-pearl-bar ag-pearl-bar-${i}`} />)
            ) : voice === 'mute' ? (
              <g className="ag-pearl-muted">
                <path d="M-1.9 -0.7 h0.9 l1.3 -1.1 v3.6 l-1.3 -1.1 h-0.9 Z" className="ag-pearl-speaker" />
                <path d="M1.1 -0.9 l1.8 1.8 M2.9 -0.9 l-1.8 1.8" className="ag-pearl-line ag-pearl-line-flat" />
              </g>
            ) : (
              <g className="ag-pearl-voice">
                {voice === 'wave' && <Wave kind={activity === 'purr' ? 'low' : 'mid'} />}
                {voice === 'noise' && <path d={NOISE} className={`ag-pearl-line ag-pearl-noise${activity === 'feedback' ? ' ag-pearl-line-hot' : ''}`} />}
                {voice === 'blip' && <path key={`blip-${face.activityId}`} d={BLIP} className="ag-pearl-line ag-pearl-blip" />}
                {voice === 'tune' && (
                  <g key={`tune-${face.activityId}`}>
                    <Wave kind="low" className="ag-pearl-tune ag-pearl-tune-0" />
                    <Wave kind="high" className="ag-pearl-tune ag-pearl-tune-1" />
                    <Wave kind="mid" className="ag-pearl-tune ag-pearl-tune-2" />
                  </g>
                )}
              </g>
            )}
            {face.vigilance === 'asleep' && voice === 'wave' && <circle r="0.55" className="ag-pearl-pulse" />}
          </g>
        </g>

        {(activity === 'hum' || activity === 'chime' || activity === 'murmur') && (
          <g key={`notes-${face.activityId}`}>
            {(activity === 'chime' ? [[7.2, -7.5]] : activity === 'murmur' ? [[6.8, -8]] : [[-8.6, -6], [7.6, -7.4], [-7.2, -9.2]]).map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <g className={`ag-pearl-note ag-pearl-note-${i}`}>
                  <ellipse rx="0.95" ry="0.72" transform="rotate(-20)" className="ag-pearl-note-head" />
                  <path d={NOTE_STEM} className="ag-pearl-note-stem" />
                </g>
              </g>
            ))}
          </g>
        )}

        {activity === 'listen' && (
          <g transform={`translate(${face.facing * 12.2} 0.4) scale(${face.facing} 1)`}>
            <path d="M-1.4 -1.6 A2.4 2.4 0 0 1 -1.4 1.6" className="ag-pearl-ear" />
            <path d="M-0.4 -3 A4 4 0 0 1 -0.4 3" className="ag-pearl-ear ag-pearl-ear-2" />
          </g>
        )}

        {face.vigilance === 'asleep' && (
          <g transform="translate(6.8 -10)">
            <path d={Z} className="ag-z ag-pearl-z" />
            <path d={Z} className="ag-z ag-z-2 ag-pearl-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
