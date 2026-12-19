import type { CSSProperties, ReactNode, Ref } from 'react'
import { clampSpeed } from '../core/engine'
import type { AvatarFace } from '../core/types'
import './avatar-base.css'

export interface AvatarShellProps {
  /** CSS namespace of the character (`ag-<name>`). */
  name: string
  face: AvatarFace
  size: number
  speed: number
  stageWidth?: number
  /** Resolved colors; each key becomes a `--ag-c-<key>` CSS variable. */
  palette?: Readonly<Record<string, string | undefined>>
  label: string
  /** Character handles its own walk cycle (disables the generic one). */
  customGait?: boolean
  className?: string
  style?: CSSProperties
  rootRef?: Ref<HTMLDivElement>
  children: ReactNode
}

/** Share of `size` a character may sway inside its own box when it has no room to roam. */
const CONTAINED_TRAVEL = 0.1

/**
 * Common frame for every character: sizing, speed, palette variables, accessibility,
 * travel along the stage, gait cycle and one-shot motions. Characters only draw the SVG.
 */
export function AvatarShell({
  name,
  face,
  size,
  speed,
  stageWidth,
  palette,
  label,
  customGait = false,
  className,
  style,
  rootRef,
  children
}: AvatarShellProps): React.JSX.Element {
  const width = Math.max(size, stageWidth ?? size)
  const travel = (width - size) / 2 + size * CONTAINED_TRAVEL
  const classes = [
    'ag-avatar',
    `ag-${name}`,
    `ag-is-${face.vigilance}`,
    face.working && 'ag-is-working',
    face.speaking && 'ag-is-speaking',
    face.activity && `ag-act-${face.activity}`,
    face.gait && `ag-gait-${face.gait}`,
    customGait && 'ag-custom-gait',
    className
  ]
    .filter(Boolean)
    .join(' ')

  const vars: Record<string, string> = {
    '--ag-duration-scale': String(Number((1 / clampSpeed(speed)).toFixed(4))),
    '--ag-size': `${size}px`,
    '--ag-facing': String(face.facing)
  }
  for (const [key, value] of Object.entries(palette ?? {})) {
    if (value) vars[`--ag-c-${key}`] = value
  }

  return (
    <div
      ref={rootRef}
      className={classes}
      role="img"
      aria-label={label}
      style={{ width, height: size, ...vars, ...style } as CSSProperties}
    >
      <div
        className="ag-avatar-track"
        data-ag-body=""
        style={{
          width: size,
          height: size,
          transform: `translateX(${(face.x * travel).toFixed(2)}px)`,
          transitionDuration: `${face.travelMs}ms`
        }}
      >
        <div className="ag-avatar-gait">
          <div key={face.motionId} className={`ag-avatar-body${face.motion ? ` ag-motion-${face.motion}` : ''}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
