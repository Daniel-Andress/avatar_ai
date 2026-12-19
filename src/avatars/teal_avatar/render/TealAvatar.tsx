import type { AvatarFace, AvatarRenderProps } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import { PixelSprite, pixelEllipse, pixelText } from '../../../react/pixel'
import './teal-avatar.css'

export const RUNE_PALETTE = {
  outline: '#0b2226',
  light: '#2dd4bf',
  robe: '#0f766e',
  shade: '#134e4a',
  trim: '#fbbf24',
  void: '#030712',
  eye: '#a5f3fc',
  crystal: '#22d3ee',
  wood: '#9a5b2e',
  spark: '#f0abfc'
} as const

/*
 * 16-bit sprite on a 20-column grid: column 0 sits at x = -10 and row 0 at y = -12, one pixel per
 * drawing unit. Legend: o outline · l light · h robe · s shade · g trim · k glove · f the void
 * under the hood · c gem.
 */
const ROBE_LEGEND = {
  o: 'ag-teal-o',
  l: 'ag-teal-l',
  h: 'ag-teal-h',
  s: 'ag-teal-s',
  g: 'ag-teal-g',
  k: 'ag-teal-g',
  f: 'ag-teal-f',
  c: 'ag-teal-c'
}

/** Rows 0-2: the tip of the hood (it sways, flops in a gust and droops in its sleep). */
const TIP = ['.........oo.........', '........olso........', '........olso........']

/** Rows 3-21: hood, face opening, sleeves and robe. */
const ROBE = [
  '.......olhsso.......',
  '.......olhhso.......',
  '......olhhhsso......',
  '.....olhhhhhsso.....',
  '....olhhhhhhhsso....',
  '...olhggggggggsso...',
  '...olgffffffffgso...',
  '...olgffffffffgso...',
  '...olgffffffffgso...',
  '...olgffffffffgso...',
  '...olhggggggggsso...',
  '..olhhhhhgghhhhsso..',
  '.olhhhhhhhhhhhhhsso.',
  '.kklhhhhhcchhhhhsko.',
  '.oolhhhhhcchhhhhsoo.',
  '..olhhhhhhhhhhhhso..',
  '..olhhhhhhhhhhhsso..',
  '.olhhhhhhhhhhhhhsso.',
  '.oggggggggggggggggo.'
]

/** Row 22: boots, standing and the two walking frames. */
const BOOTS = ['.....ooo....ooo.....']
const BOOT_LEFT = ['.....ooo............']
const BOOT_RIGHT = ['............ooo.....']

const CRYSTAL = ['.c.', 'cCc', 'cCc', '.c.']
const STAFF = ['gwg', ...Array<string>(17).fill('.w.')]
const STAFF_LEGEND = { c: 'ag-teal-c', C: 'ag-teal-core', g: 'ag-teal-g', w: 'ag-teal-w' }

const SHADOW = ['################', '..############..']
const INK = { '#': 'ag-teal-ink' }
const SPARK = { '#': 'ag-teal-spark' }

/** Starburst around the crystal, three frames. */
const BURST = [
  { rows: ['.#.', '#.#', '.#.'], x: -11, y: -10 },
  { rows: ['#.#.#', '.....', '#...#', '.....', '#.#.#'], x: -12, y: -11 },
  {
    rows: ['#...#...#', '.........', '.........', '.........', '#.......#', '.........', '.........', '.........', '#...#...#'],
    x: -14,
    y: -13
  }
]

/** Glyphs that rise around it while it channels or levitates: [rows, x, y]. */
const RUNES = [
  [['#.#', '.#.', '#.#'], -15, 3],
  [['.#.', '###', '.#.'], 11, 0],
  [['##.', '#.#', '.##'], -14, -6]
] as const

const PLUS = ['.#.', '###', '.#.']
const SPARKLES = [
  [-8, -14],
  [5, -15],
  [9, -6],
  [-14, -1]
] as const

const PUFF = ['.##.', '####', '.##.']
const PUFFS = [
  [-8, -11],
  [3, -14],
  [6, -8]
] as const

const BOOK = ['.pppp.pppp.', 'pqqqpwpqqqp', 'pppppwppppp', 'pqqppwpqqpp', 'wwwwwwwwwww']
const BOOK_LEGEND = { p: 'ag-teal-page', q: 'ag-teal-s', w: 'ag-teal-w' }

const CANDLE = ['.o.', 'xxx', 'xxx', 'xxx', 'ooo']
const FLAME_A = ['.y.', 'yYy']
const FLAME_B = ['y..', '.Yy']
const CANDLE_LEGEND = { o: 'ag-teal-o', x: 'ag-teal-wax', y: 'ag-teal-g', Y: 'ag-teal-flame' }

const SHIELD = pixelEllipse(27, 28)
const GLOW = pixelEllipse(9, 9, true)
const HALO = pixelEllipse(7, 7, true)
const LEVEL_UP = pixelText('LV UP')
const QUESTION = pixelText('?')
const BANG = pixelText('!')
const ZED = pixelText('Z')

/** [x, y, width, height] of one lit pixel run, relative to the eye's 2×2 cell. */
type Run = readonly [number, number, number, number]

const EYE: Record<string, readonly Run[]> = {
  normal: [[0, 0, 2, 2]],
  closed: [[0, 1, 2, 1]],
  happy: [
    [-1, 1, 1, 1],
    [0, 0, 1, 1],
    [1, 1, 1, 1]
  ],
  surprised: [[0, -1, 2, 3]],
  focused: [[0, 0, 2, 1]],
  grumpy: [
    [0, 0, 1, 1],
    [0, 1, 2, 1]
  ],
  nervous: [[0, 0, 1, 2]],
  dizzy: [
    [-1, -1, 1, 1],
    [1, -1, 1, 1],
    [0, 0, 1, 1],
    [-1, 1, 1, 1],
    [1, 1, 1, 1]
  ]
}

/** Face opening under the hood, in drawing units (inclusive pixel columns / rows). */
const FACE = { left: -4, right: 3, top: -3, bottom: 0 }
const LEFT_EYE = [-3, -2] as const
const RIGHT_EYE = [1, -2] as const

function eyeShape(face: AvatarFace): keyof typeof EYE {
  const { activity, expression } = face
  if (activity === 'smoke') return 'dizzy'
  if (activity === 'sparkle' || activity === 'levelup' || activity === 'bow') return 'happy'
  if (activity === 'levitate' || face.vigilance === 'asleep' || expression === 'sleepy') return 'closed'
  if (expression === 'proud') return 'happy'
  return expression in EYE ? expression : 'normal'
}

/** Both glowing eyes as one path: pixel shapes per expression, moved a whole pixel by the gaze. */
function eyesPath(face: AvatarFace): string {
  const shape = eyeShape(face)
  const runs = (side: 'left' | 'right'): Run[] => {
    const closed = face.blink || face.wink === side
    const base = closed && shape !== 'dizzy' && shape !== 'happy' ? EYE.closed : EYE[shape]
    const [cx, cy] = side === 'left' ? LEFT_EYE : RIGHT_EYE
    // The right eye mirrors the left one inside its 2-pixel cell.
    return base.map(([x, y, w, h]) => [cx + (side === 'left' ? x : 2 - x - w), cy + y, w, h])
  }
  const all = [...runs('left'), ...runs('right')]
  const minX = Math.min(...all.map(([x]) => x))
  const maxX = Math.max(...all.map(([x, , w]) => x + w - 1))
  const minY = Math.min(...all.map(([, y]) => y))
  const maxY = Math.max(...all.map(([, y, , h]) => y + h - 1))
  const want = (v: number, dead: number) => (v > dead ? 1 : v < -dead ? -1 : 0)
  const dx = Math.max(FACE.left - minX, Math.min(FACE.right - maxX, want(face.gaze.x, 0.35)))
  const dy = Math.max(FACE.top - minY, Math.min(FACE.bottom - maxY, want(face.gaze.y, 0.45)))
  return all.map(([x, y, w, h]) => `M${x + dx} ${y + dy}h${w}v${h}h${-w}z`).join('')
}

/** Rune: a theatrical little 16-bit mage with an AI crystal on its staff. */
export function TealAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Rune',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const { activity } = face
  const asleep = face.vigilance === 'asleep'
  const channeling = face.working || activity === 'levitate'
  const candle = activity === 'candle' || activity === 'slumber' || face.vigilance !== 'awake'
  const dim = asleep || face.expression === 'sleepy'

  return (
    <AvatarShell
      name="teal"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...RUNE_PALETTE, ...palette }}
      label={label}
      customGait
      className={['ag-retro', channeling && 'ag-teal-channeling', className].filter(Boolean).join(' ')}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-16 -16 32 32" aria-hidden="true">
        <PixelSprite rows={SHADOW} legend={{ '#': 'ag-teal-shadow' }} x={-8} y={10} className="ag-teal-shadow-px" />

        {activity === 'shield' && <PixelSprite key={`shield-${face.activityId}`} rows={SHIELD} legend={{ '#': 'ag-teal-c' }} x={-14} y={-15} className="ag-teal-shield" />}

        <g transform={face.facing < 0 ? 'matrix(-1 0 0 1 -1 0)' : undefined}>
          {candle && <PixelSprite rows={HALO} legend={{ '#': 'ag-teal-candle-glow' }} x={7} y={1} />}
          {(face.working || activity === 'spell') && <PixelSprite rows={GLOW} legend={{ '#': 'ag-teal-crystal-glow' }} x={-14} y={-14} />}

          <g className="ag-teal-figure">
            <g className="ag-teal-staff">
              <PixelSprite rows={STAFF} legend={STAFF_LEGEND} x={-11} y={-7} />
              <PixelSprite rows={CRYSTAL} legend={STAFF_LEGEND} x={-11} y={-11} className="ag-teal-crystal" />
            </g>
            <g className="ag-teal-upper">
              <PixelSprite rows={TIP} legend={ROBE_LEGEND} x={-10} y={-12} className="ag-teal-tip" />
              <PixelSprite rows={ROBE} legend={ROBE_LEGEND} x={-10} y={-9} />
              <path d={eyesPath(face)} className={dim ? 'ag-teal-eye ag-teal-eye-dim' : 'ag-teal-eye'} />
              {face.speaking && <rect x="-1" y="0" width="2" height="1" className="ag-teal-eye ag-teal-mouth ag-px" />}
              {face.expression === 'nervous' && <rect x="7" y="-4" width="1" height="2" className="ag-teal-eye ag-teal-sweat ag-px" />}
              {activity === 'grimoire' && (
                <g>
                  <PixelSprite rows={BOOK} legend={BOOK_LEGEND} x={-6} y={3} />
                  <rect x="0" y="1" width="1" height="3" className="ag-teal-page ag-teal-flip ag-px" />
                </g>
              )}
            </g>
            <PixelSprite rows={BOOTS} legend={ROBE_LEGEND} x={-10} y={10} className="ag-teal-boots" />
            <PixelSprite rows={BOOT_LEFT} legend={ROBE_LEGEND} x={-10} y={10} className="ag-teal-step ag-teal-step-a" />
            <PixelSprite rows={BOOT_RIGHT} legend={ROBE_LEGEND} x={-10} y={10} className="ag-teal-step ag-teal-step-b" />
          </g>

          {candle && (
            <g className="ag-teal-candle">
              <PixelSprite rows={CANDLE} legend={CANDLE_LEGEND} x={9} y={6} />
              <PixelSprite rows={FLAME_A} legend={CANDLE_LEGEND} x={9} y={4} className="ag-teal-flame-a" />
              <PixelSprite rows={FLAME_B} legend={CANDLE_LEGEND} x={9} y={4} className="ag-teal-flame-b" />
            </g>
          )}

          {activity === 'spell' && (
            <g key={`burst-${face.activityId}`}>
              {BURST.map((frame, i) => (
                <PixelSprite key={i} rows={frame.rows} legend={SPARK} x={frame.x} y={frame.y} className={`ag-teal-burst ag-teal-burst-${i}`} />
              ))}
            </g>
          )}

          {channeling &&
            RUNES.map(([rows, x, y], i) => (
              <PixelSprite key={i} rows={rows} legend={{ '#': 'ag-teal-c' }} x={x} y={y} className={`ag-teal-rune ag-teal-rune-${i}`} />
            ))}
        </g>

        {activity === 'sparkle' &&
          SPARKLES.map(([x, y], i) => <PixelSprite key={i} rows={PLUS} legend={INK} x={x} y={y} className={`ag-teal-twinkle ag-teal-twinkle-${i % 2}`} />)}

        {activity === 'smoke' &&
          PUFFS.map(([x, y], i) => <PixelSprite key={`${face.activityId}-${i}`} rows={PUFF} legend={{ '#': 'ag-teal-smoke' }} x={x} y={y} className={`ag-teal-puff ag-teal-puff-${i}`} />)}

        {activity === 'levelup' && (
          <PixelSprite key={`lv-${face.activityId}`} rows={LEVEL_UP} legend={{ '#': 'ag-teal-level' }} x={-9} y={-16} className="ag-teal-caption" />
        )}
        {activity === 'ponder' && <PixelSprite rows={QUESTION} legend={INK} x={4} y={-16} className="ag-teal-bob" />}
        {activity === 'alert' && <PixelSprite key={`bang-${face.activityId}`} rows={BANG} legend={INK} x={4} y={-16} className="ag-teal-pop" />}

        {(activity === 'warp' || activity === 'arrive') && (
          <rect key={`beam-${face.activityId}`} x="-1.5" y="-16" width="2" height="27" className="ag-teal-beam ag-px" />
        )}

        {asleep && (
          <g>
            <PixelSprite rows={ZED} legend={INK} x={4} y={-12} className="ag-teal-z" />
            <PixelSprite rows={ZED} legend={INK} x={4} y={-12} className="ag-teal-z ag-teal-z-2" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
