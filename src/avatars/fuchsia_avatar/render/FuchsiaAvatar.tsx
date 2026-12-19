import { useId, type CSSProperties } from 'react'
import type { AvatarFace, AvatarRenderProps } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import { PixelSprite, pixelText } from '../../../react/pixel'
import './fuchsia-avatar.css'

export const BYTE_PALETTE = {
  outline: '#4a044e',
  light: '#f5d0fe',
  base: '#d946ef',
  shade: '#a21caf',
  eye: '#ffffff',
  pupil: '#1e1b4b',
  bit: '#22d3ee',
  spark: '#facc15',
  heart: '#fb7185'
} as const

/*
 * The chunkiest of the retro cast: a 16-unit viewBox, so each pixel is 1/16 of its size. The blob
 * changes shape with real sprite frames (normal, squished, stretched, puddle) instead of scaling.
 * Legend: o outline · l light · b base · s shade.
 */
const LEGEND = { o: 'ag-fuchsia-o', l: 'ag-fuchsia-l', b: 'ag-fuchsia-b', s: 'ag-fuchsia-s' }

interface Frame {
  rows: readonly string[]
  x: number
  y: number
  /** Top-left of the left and right eye cells (2×2), and of the mouth. */
  eyes: readonly [number, number, number]
  mouth: readonly [number, number]
}

const NORMAL: Frame = {
  rows: ['...oooo...', '..olllbo..', '.olbbbbbo.', 'olbbbbbbbo', 'obbbbbbbbo', 'obbbbbbbbo', 'obbbbbbbso', 'osbbbbbsso', '.oooooooo.'],
  x: -5,
  y: -5,
  eyes: [-3, 1, -2],
  mouth: [-1, 1]
}

const SQUISH: Frame = {
  rows: ['...oooooo...', '.oollllbboo.', 'olbbbbbbbbbo', 'obbbbbbbbbbo', 'obbbbbbbbbbo', 'osbbbbbbbbso', '.oooooooooo.'],
  x: -6,
  y: -3,
  eyes: [-4, 2, -1],
  mouth: [-1, 1]
}

const STRETCH: Frame = {
  rows: ['..oooo..', '.ollbbo.', 'olbbbbbo', 'olbbbbbo', 'obbbbbbo', 'obbbbbbo', 'obbbbbbo', 'obbbbbbo', 'obbbbbso', 'osbbbsso', '.oooooo.'],
  x: -4,
  y: -7,
  eyes: [-3, 1, -4],
  mouth: [-1, -1]
}

const PUDDLE: Frame = {
  rows: ['....oooooo....', '..oolbbbbsoo..', '.olbbbbbbbbso.', 'oooooooooooooo'],
  x: -7,
  y: 0,
  eyes: [-3, 1, 1],
  mouth: [-1, 2]
}

/** Keeps only rows [r0, r1) and columns [c0, c1) of a sprite, in place. */
const crop = (rows: readonly string[], r0: number, r1: number, c0 = 0, c1 = Infinity) =>
  rows.map((row, r) => (r < r0 || r >= r1 ? '' : [...row].map((pixel, c) => (c >= c0 && c < c1 ? pixel : '.')).join('')))

/** Scatter: the blob falls apart in four chunks. Tear: three slices slide sideways. */
const CHUNKS = [crop(NORMAL.rows, 0, 5, 0, 5), crop(NORMAL.rows, 0, 5, 5), crop(NORMAL.rows, 5, 9, 0, 5), crop(NORMAL.rows, 5, 9, 5)]
const SLICES = [crop(NORMAL.rows, 0, 3), crop(NORMAL.rows, 3, 6), crop(NORMAL.rows, 6, 9)]

const MINI = ['.ooo.', 'owbwo', 'obbbo', '.ooo.']
const MINI_LEGEND = { ...LEGEND, w: 'ag-fuchsia-eye' }
const HEART = ['#.#', '###', '.#.']
const SHADOW = ['########']
const HOLE = ['.######.', '########']
const BANG = pixelText('!')
const QUESTION = pixelText('?')
const ZED = pixelText('Z')

/** Stray pixels it eats: start position and color class. */
const CRUMBS = [
  [-7, -6, 'ag-fuchsia-bit'],
  [6, -5, 'ag-fuchsia-spark'],
  [-7, 1, 'ag-fuchsia-bit']
] as const

function frameFor(face: AvatarFace): Frame {
  const { activity } = face
  if (face.vigilance === 'asleep' || activity === 'puddle') return PUDDLE
  if (activity === 'squish' || activity === 'melt' || activity === 'blown' || activity === 'giggle' || face.vigilance === 'drowsy') return SQUISH
  if (activity === 'stretch' || activity === 'curious') return STRETCH
  return NORMAL
}

type Px = readonly [number, number, number, number]
const path = (runs: readonly Px[]) => runs.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`).join('')

/** White eye pixels, dark pupil (or closed/happy line) pixels, for both eyes. */
function eyePaths(face: AvatarFace, frame: Frame): { white: string; dark: string } {
  const [lx, rx, ey] = frame.eyes
  const { expression, activity } = face
  const white: Px[] = []
  const dark: Px[] = []
  const asleep = face.vigilance === 'asleep' || expression === 'sleepy' || activity === 'melt'
  const happy = expression === 'happy' || expression === 'proud' || activity === 'purr' || activity === 'giggle' || activity === 'split'
  const loading = face.working && !activity
  for (const side of ['left', 'right'] as const) {
    const x = side === 'left' ? lx : rx
    const mirror = (dx: number, w = 1) => (side === 'left' ? x + dx : x + 2 - dx - w)
    if (face.blink || face.wink === side || asleep || activity === 'blown') {
      dark.push([x, ey + 1, 2, 1])
    } else if (happy) {
      // A closed, smiling eye: a little arch leaning outwards.
      dark.push([mirror(-1), ey + 1, 1, 1], [mirror(0, 2), ey, 2, 1])
    } else if (expression === 'surprised' || activity === 'curious') {
      white.push([x, ey - 1, 2, 3])
      dark.push([x + (face.gaze.x > 0.2 ? 1 : 0), ey, 1, 1])
    } else if (expression === 'focused') {
      white.push([x, ey + 1, 2, 1])
      dark.push([x + (face.gaze.x > 0.2 ? 1 : face.gaze.x < -0.2 ? 0 : side === 'left' ? 1 : 0), ey + 1, 1, 1])
    } else {
      white.push([x, ey, 2, 2])
      // Loading: the pupil runs around the eye; otherwise it follows the gaze (bottom-inner at rest).
      if (!loading) {
        const px = face.gaze.x > 0.2 ? 1 : face.gaze.x < -0.2 ? 0 : side === 'left' ? 1 : 0
        const py = face.gaze.y < -0.3 || expression === 'nervous' ? 0 : 1
        dark.push([x + px, ey + py, 1, 1])
        if (expression === 'grumpy') dark.push([mirror(1), ey, 1, 1])
      }
    }
  }
  return { white: path(white), dark: path(dark) }
}

function mouthPath(face: AvatarFace, frame: Frame): string | null {
  const [mx, my] = frame.mouth
  const { expression, activity } = face
  if (face.vigilance === 'asleep' || activity === 'puddle') return null
  if (activity === 'munch') return null
  if (expression === 'happy' || expression === 'proud' || activity === 'purr' || activity === 'split') {
    return path([
      [mx - 1, my, 1, 1],
      [mx + 2, my, 1, 1],
      [mx, my + 1, 2, 1]
    ])
  }
  if (expression === 'surprised' || activity === 'curious') return path([[mx, my, 2, 2]])
  if (expression === 'sleepy' || activity === 'melt') return path([[mx, my, 1, 1]])
  return path([[mx, my, 2, 1]])
}

function Face({ face, frame }: { face: AvatarFace; frame: Frame }): React.JSX.Element {
  const eyes = eyePaths(face, frame)
  const mouth = mouthPath(face, frame)
  const [lx, rx, ey] = frame.eyes
  const [mx, my] = frame.mouth
  const chomping = face.speaking || face.activity === 'munch'
  return (
    <g className="ag-px">
      <path d={eyes.white} className="ag-fuchsia-eye" />
      <path d={eyes.dark} className="ag-fuchsia-pupil" />
      {face.working && !face.activity && (
        <>
          <rect x={lx} y={ey} width="1" height="1" className="ag-fuchsia-pupil ag-fuchsia-loading" />
          <rect x={rx} y={ey} width="1" height="1" className="ag-fuchsia-pupil ag-fuchsia-loading" />
        </>
      )}
      {chomping ? (
        <g>
          <rect x={face.activity === 'munch' ? mx - 1 : mx} y={my} width={face.activity === 'munch' ? 4 : 2} height="2" className="ag-fuchsia-mouth ag-fuchsia-chomp-open" />
          <rect x={mx} y={my} width="2" height="1" className="ag-fuchsia-mouth ag-fuchsia-chomp-shut" />
        </g>
      ) : (
        mouth && <path d={mouth} className="ag-fuchsia-mouth" />
      )}
      {face.expression === 'nervous' && <rect x={rx + 3} y={ey - 2} width="1" height="2" className="ag-fuchsia-bit ag-fuchsia-sweat" />}
    </g>
  )
}

/** Byte: a mischievous, greedy little blob of pixels. */
export function FuchsiaAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Byte',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const { activity } = face
  const asleep = face.vigilance === 'asleep'
  const frame = frameFor(face)
  const digging = activity === 'dig' || activity === 'rise'

  let body: React.JSX.Element
  if (activity === 'scatter') {
    const [lx, rx, ey] = NORMAL.eyes
    body = (
      <g key={`scatter-${face.activityId}`}>
        {CHUNKS.map((rows, i) => (
          <g key={i} className={`ag-fuchsia-chunk ag-fuchsia-chunk-${i}`}>
            <PixelSprite rows={rows} legend={LEGEND} x={NORMAL.x} y={NORMAL.y} />
            {i < 2 && (
              <g className="ag-px">
                <rect x={i === 0 ? lx : rx} y={ey} width="2" height="2" className="ag-fuchsia-eye" />
                <rect x={(i === 0 ? lx : rx) + (i === 0 ? 1 : 0)} y={ey + 1} width="1" height="1" className="ag-fuchsia-pupil" />
              </g>
            )}
          </g>
        ))}
      </g>
    )
  } else if (activity === 'tear') {
    body = (
      <g key={`tear-${face.activityId}`}>
        {SLICES.map((rows, i) => (
          <g key={i} className={`ag-fuchsia-slice ag-fuchsia-slice-${i}`}>
            <PixelSprite rows={rows} legend={LEGEND} x={NORMAL.x} y={NORMAL.y} />
            {i === 1 && <Face face={face} frame={NORMAL} />}
            {i === 2 && <path d={mouthPath(face, NORMAL) ?? ''} className="ag-fuchsia-mouth ag-px" />}
          </g>
        ))}
      </g>
    )
  } else {
    body = (
      <g>
        <PixelSprite rows={frame.rows} legend={LEGEND} x={frame.x} y={frame.y} />
        <Face face={face} frame={frame} />
      </g>
    )
  }

  return (
    <AvatarShell
      name="fuchsia"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...BYTE_PALETTE, ...palette }}
      label={label}
      customGait
      className={['ag-retro', className].filter(Boolean).join(' ')}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-8 -8 16 16" aria-hidden="true">
        <defs>
          <clipPath id={`fuchsia-floor-${uid}`}>
            <rect x="-12" y="-12" width="24" height="16" />
          </clipPath>
        </defs>

        {!asleep && <PixelSprite rows={SHADOW} legend={{ '#': 'ag-fuchsia-shadow' }} x={-4} y={4} className="ag-fuchsia-shadow-px" />}
        {digging && <PixelSprite key={`hole-${face.activityId}`} rows={HOLE} legend={{ '#': 'ag-fuchsia-hole' }} x={-4} y={3} className="ag-fuchsia-hole-px" />}

        <g clipPath={digging ? `url(#fuchsia-floor-${uid})` : undefined}>
          <g className="ag-fuchsia-figure">{body}</g>
        </g>

        {activity === 'split' && (
          <g key={`split-${face.activityId}`}>
            <PixelSprite rows={MINI} legend={MINI_LEGEND} x={-8} y={0} className="ag-fuchsia-mini ag-fuchsia-mini-l" />
            <PixelSprite rows={MINI} legend={MINI_LEGEND} x={3} y={0} className="ag-fuchsia-mini ag-fuchsia-mini-r" />
          </g>
        )}

        {activity === 'munch' &&
          CRUMBS.map(([x, y, tone], i) => (
            <rect
              key={`${face.activityId}-${i}`}
              x={x}
              y={y}
              width="1"
              height="1"
              className={`${tone} ag-fuchsia-crumb ag-fuchsia-crumb-${i} ag-px`}
              style={{ '--ag-dx': `${NORMAL.mouth[0] - x}px`, '--ag-dy': `${NORMAL.mouth[1] - y}px` } as CSSProperties}
            />
          ))}

        {activity === 'purr' &&
          [
            [-8, -5],
            [5, -7]
          ].map(([x, y], i) => (
            <PixelSprite key={`${face.activityId}-${i}`} rows={HEART} legend={{ '#': 'ag-fuchsia-heart' }} x={x} y={y} className={`ag-fuchsia-float ag-fuchsia-float-${i}`} />
          ))}

        {activity === 'alert' && <PixelSprite key={`bang-${face.activityId}`} rows={BANG} legend={{ '#': 'ag-fuchsia-spark' }} x={4} y={-8} className="ag-fuchsia-bob" />}
        {activity === 'think' && <PixelSprite rows={QUESTION} legend={{ '#': 'ag-fuchsia-bit' }} x={4} y={-8} className="ag-fuchsia-bob" />}

        {asleep && (
          <g>
            <rect x="7" y="3" width="2" height="1" className="ag-fuchsia-bit ag-fuchsia-cursor ag-px" />
            <PixelSprite rows={ZED} legend={{ '#': 'ag-fuchsia-z' }} x={3} y={-4} className="ag-fuchsia-z" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
