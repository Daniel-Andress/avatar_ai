import { useId } from 'react'
import type { AvatarFace, AvatarRenderProps, Expression } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import './obsidian-avatar.css'

export const NOIR_PALETTE = {
  light: '#334155',
  base: '#0f172a',
  shade: '#020617',
  eye: '#f8fafc',
  glow: '#c7d2fe'
} as const

const EYE_TRAVEL_X = 2.6
const EYE_TRAVEL_Y = 1.9
const Z = 'M0 0 h1.6 l-1.6 1.8 h1.6'

const EYE_RY: Record<Exclude<Expression, 'happy' | 'proud'>, number> = {
  normal: 2.25,
  surprised: 2.75,
  focused: 1.2,
  sleepy: 0.65,
  nervous: 2.3,
  grumpy: 1.25
}

function NoirEye({ cx, side, face }: { cx: number; side: 'left' | 'right'; face: AvatarFace }): React.JSX.Element {
  const { expression } = face
  if (face.activity === 'meditate') {
    return (
      <g transform={`translate(${cx} 0.2)`}>
        <path d="M-1.6 -0.3 Q0 1.1 1.6 -0.3" className="ag-obsidian-eye-line" />
      </g>
    )
  }
  const closed = face.blink || face.wink === side
  const arc = expression === 'happy' || expression === 'proud'
  return (
    <g transform={`translate(${cx} -0.4)`}>
      <g className="ag-eye" style={{ transform: `scaleY(${closed ? 0.1 : 1})` }}>
        {arc && !closed ? (
          <path d="M-1.75 0.7 Q0 -1.55 1.75 0.7" className="ag-obsidian-eye-line" />
        ) : (
          <ellipse
            rx={expression === 'surprised' ? 1.85 : 1.45}
            ry={arc ? 2.25 : EYE_RY[expression as keyof typeof EYE_RY]}
            className="ag-obsidian-eye"
          />
        )}
      </g>
      {expression === 'grumpy' && !closed && (
        <path d={side === 'left' ? 'M-1.9 -2.1 L1.7 -1.1' : 'M-1.7 -1.1 L1.9 -2.1'} className="ag-obsidian-lid" />
      )}
    </g>
  )
}

/** Noir: a mysterious matte orb. Mostly shadow; its eyes do the talking. */
export function ObsidianAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Noir',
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
      name="obsidian"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...NOIR_PALETTE, ...palette }}
      label={label}
      className={className}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-15 -15 30 30" aria-hidden="true">
        <defs>
          <radialGradient id={`noir-skin-${uid}`} cx="36%" cy="28%" r="76%">
            <stop offset="0%" className="ag-obsidian-stop-light" />
            <stop offset="48%" className="ag-obsidian-stop-base" />
            <stop offset="100%" className="ag-obsidian-stop-shade" />
          </radialGradient>
          <clipPath id={`noir-clip-${uid}`}>
            <circle r="9.6" />
          </clipPath>
        </defs>

        <ellipse cx="0" cy="11.6" rx="6.6" ry="0.9" className="ag-obsidian-shadow" />

        {face.working && (
          <g>
            <circle r="12.6" className="ag-obsidian-orbit" />
            <g className="ag-obsidian-dot">
              <circle cx="0" cy="-12.6" r="1.05" />
            </g>
          </g>
        )}

        {activity === 'eclipse' && <circle key={`eclipse-${face.activityId}`} r="10.2" className="ag-obsidian-halo" />}

        <g className="ag-obsidian-figure">
          {activity === 'meditate' && (
            <g>
              <circle r="10.6" className="ag-obsidian-aura" />
              <circle r="10.6" className="ag-obsidian-aura ag-obsidian-aura-2" />
            </g>
          )}
          {activity === 'glow' && <circle key={`glow-${face.activityId}`} r="10.4" className="ag-obsidian-purr" />}

          <circle r="9.6" fill={`url(#noir-skin-${uid})`} className="ag-obsidian-body" />
          <g clipPath={`url(#noir-clip-${uid})`}>
            <g className="ag-obsidian-eyelayer">
              <g className="ag-eyes" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
                <NoirEye cx={-3.0} side="left" face={face} />
                <NoirEye cx={3.0} side="right" face={face} />
              </g>
            </g>
          </g>
          <ellipse cx="-3.4" cy="-5.8" rx="2.5" ry="1.05" className="ag-obsidian-gloss" />
        </g>

        {face.vigilance === 'asleep' && (
          <g transform="translate(7.4 -9)">
            <path d={Z} className="ag-z ag-obsidian-z" />
            <path d={Z} className="ag-z ag-z-2 ag-obsidian-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
