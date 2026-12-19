import type { AvatarFace, AvatarRenderProps } from '../../../core/types'
import { AvatarShell } from '../../../react/AvatarShell'
import { PixelSprite, pixelEllipse, pixelText } from '../../../react/pixel'
import './red-avatar.css'

export const KILO_PALETTE = {
  outline: '#1c1917',
  light: '#e2e8f0',
  steel: '#94a3b8',
  shade: '#475569',
  tunic: '#dc2626',
  gold: '#fbbf24',
  visor: '#0f172a',
  eye: '#67e8f9',
  wood: '#92400e',
  heart: '#f43f5e'
} as const

/*
 * 8-bit sprite on a 16-column grid: column 0 sits at x = -8 and row 0 at y = -9 (viewBox 24 units,
 * so its pixels are chunkier than Rune's). Legend: o outline · n steel light · m steel · s steel
 * shade · r tunic · R plume light · g gold · k visor · b belt.
 */
const LEGEND = {
  o: 'ag-red-o',
  n: 'ag-red-n',
  m: 'ag-red-m',
  s: 'ag-red-s',
  r: 'ag-red-r',
  R: 'ag-red-plume-light',
  g: 'ag-red-g',
  k: 'ag-red-k',
  b: 'ag-red-b',
  w: 'ag-red-blade',
  h: 'ag-red-heart',
  y: 'ag-red-glow',
  Y: 'ag-red-core'
}

const PLUME_A = ['.......rrr......', '......rRrr......']
const PLUME_B = ['........rr......', '......rRrrr.....']

/** Rows 2-14: helmet with a T visor, pauldrons, tunic, gauntlets and belt. */
const BODY = [
  '.....oooooo.....',
  '....onnmmmso....',
  '...onmmmmmmso...',
  '..onmmmmmmmmso..',
  '..okkkkkkkkkko..',
  '..okkkkkkkkkko..',
  '..ommmmkkmmmso..',
  '...osssssssso...',
  '...omorrrromo...',
  '..omorrggrromo..',
  '..omorrrrrromo..',
  '..nnorrrrrronn..',
  '....obbbbbbo....'
]

/** Rows 15-16: legs, standing and the two walking frames. */
const LEGS = ['....omo..omo....', '...ooo....ooo...']
const LEGS_A = ['....omo..omo....', '...ooo..........']
const LEGS_B = ['....omo..omo....', '..........ooo...']

const SWORD = ['.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', 'ggg', '.b.', '.g.']
/** The sword swung forward, with its trail. */
const SLASH = ['.g.', 'bgwwwwww', '.g.']
const TRAIL = ['##......', '...##...', '.....#..', '......#.', '.......#', '.......#']
const SHIELD = ['ooooo', 'orgro', 'ogggo', 'orgro', '.oro.', '..o..']

const CHEST_LID = ['.ooo.', 'obgbo']
const CHEST = ['ooooo', 'obbbo', 'ooooo']
const CHEST_OPEN = ['oyyyo']
const CHIP = ['ggg', 'gYg', 'ggg']
const POTION = ['.b.', 'oho', 'hhh', 'hYh', 'ooo']
const HEART = ['#.#', '###', '.#.']
const BIG_HEART = ['.#.#.', '#####', '.###.', '..#..']
const PLUS = ['.#.', '###', '.#.']
const BUG = ['.oo.', 'oooo', 'o..o']
const STAR = ['.#.', '#.#', '.#.']

const FLAME_A = ['...r...', '..rgr..', '.rgYgr.']
const FLAME_B = ['..r....', '..rgr.r', '.rgYgr.']
const LOGS = ['obbbbbo', '.o.o.o.']
const FIRE_GLOW = pixelEllipse(11, 9, true)
const SHADOW = ['############']

const BANG = pixelText('!')
const ZED = pixelText('Z')

type Run = readonly [number, number, number, number]

/** Eye shapes in the 2-row visor, relative to each eye's 2×2 cell. */
const EYE: Record<string, readonly Run[]> = {
  normal: [[0, 0, 2, 2]],
  closed: [[0, 1, 2, 1]],
  happy: [
    [-1, 1, 1, 1],
    [0, 0, 1, 1],
    [1, 1, 1, 1]
  ],
  surprised: [[-1, 0, 3, 2]],
  focused: [[-1, 1, 3, 1]],
  grumpy: [
    [0, 0, 1, 1],
    [0, 1, 2, 1]
  ],
  nervous: [[0, 0, 1, 2]]
}

const VISOR = { left: -5, right: 4 }

function eyeShape(face: AvatarFace): keyof typeof EYE {
  const { activity, expression } = face
  if (activity === 'ko' || face.vigilance === 'asleep' || expression === 'sleepy') return 'closed'
  if (activity === 'cheer' || activity === 'salute' || activity === 'victory' || expression === 'proud') return 'happy'
  if (activity === 'block' || activity === 'brace' || activity === 'ready' || activity === 'swing' || activity === 'hunt') return 'focused'
  return expression in EYE ? expression : 'normal'
}

function eyesPath(face: AvatarFace): string {
  const shape = eyeShape(face)
  const runs = (side: 'left' | 'right', cx: number): Run[] => {
    const closed = face.blink || face.wink === side
    const base = closed && shape !== 'happy' ? EYE.closed : EYE[shape]
    return base.map(([x, y, w, h]) => [cx + (side === 'left' ? x : 2 - x - w), -3 + y, w, h])
  }
  const all = [...runs('left', -3), ...runs('right', 1)]
  const minX = Math.min(...all.map(([x]) => x))
  const maxX = Math.max(...all.map(([x, , w]) => x + w - 1))
  const want = face.gaze.x > 0.35 ? 1 : face.gaze.x < -0.35 ? -1 : 0
  const dx = Math.max(VISOR.left - minX, Math.min(VISOR.right - maxX, want))
  return all.map(([x, y, w, h]) => `M${x + dx} ${y}h${w}v${h}h${-w}z`).join('')
}

/** Kilo: a brave, eager and slightly clumsy 8-bit knight-bot. */
export function RedAvatar({
  face,
  size = 48,
  speed = 1,
  stageWidth,
  palette,
  label = 'Kilo',
  className,
  style,
  rootRef
}: AvatarRenderProps): React.JSX.Element {
  const { activity } = face
  const asleep = face.vigilance === 'asleep'
  const fire = activity === 'campfire' || activity === 'stoke' || face.vigilance !== 'awake'
  const scanning = face.working && !activity
  const hearts = activity === 'potion' || activity === 'hit'
  const slashing = activity === 'swing' || activity === 'hunt'

  return (
    <AvatarShell
      name="red"
      face={face}
      size={size}
      speed={speed}
      stageWidth={stageWidth}
      palette={{ ...KILO_PALETTE, ...palette }}
      label={label}
      customGait
      className={['ag-retro', scanning && 'ag-red-scanning', className].filter(Boolean).join(' ')}
      style={style}
      rootRef={rootRef}
    >
      <svg viewBox="-12 -12 24 24" aria-hidden="true">
        <PixelSprite rows={SHADOW} legend={{ '#': 'ag-red-shadow' }} x={-6} y={8} className="ag-red-shadow-px" />
        {fire && <PixelSprite rows={FIRE_GLOW} legend={{ '#': 'ag-red-fire-glow' }} x={-6} y={0} className="ag-red-fire-glow-px" />}

        <g transform={face.facing < 0 ? 'matrix(-1 0 0 1 -1 0)' : undefined}>
          <g className="ag-red-figure">
            <g className="ag-red-upper">
              <PixelSprite rows={PLUME_A} legend={LEGEND} x={-8} y={-9} className="ag-red-plume-a" />
              <PixelSprite rows={PLUME_B} legend={LEGEND} x={-8} y={-9} className="ag-red-plume-b" />
              <PixelSprite rows={BODY} legend={LEGEND} x={-8} y={-7} />
              {!scanning && <path d={eyesPath(face)} className={asleep || face.expression === 'sleepy' ? 'ag-red-eye ag-red-eye-dim ag-px' : 'ag-red-eye ag-px'} />}
              {scanning && <rect x="-5" y="-3" width="2" height="2" className="ag-red-eye ag-red-scan ag-px" />}
              {face.speaking && <rect x="-1" y="-1" width="2" height="1" className="ag-red-eye ag-red-mouth ag-px" />}
              {face.expression === 'nervous' && <rect x="5" y="-6" width="1" height="2" className="ag-red-eye ag-red-sweat ag-px" />}
              {activity === 'potion' && <PixelSprite rows={POTION} legend={LEGEND} x={-2} y={-3} className="ag-red-potion" />}

              <g className="ag-red-sword">
                <PixelSprite rows={SWORD} legend={LEGEND} x={5} y={-5} className="ag-red-sword-up" />
                {activity === 'ko' && <PixelSprite rows={SLASH} legend={LEGEND} x={3} y={5} className="ag-red-dropped" />}
                {(slashing || activity === 'ready') && (
                  <g key={`slash-${face.activityId}`}>
                    <PixelSprite rows={SLASH} legend={LEGEND} x={5} y={3} className="ag-red-sword-out" />
                    {slashing && <PixelSprite rows={TRAIL} legend={{ '#': 'ag-red-trail' }} x={6} y={-4} className="ag-red-trail-px" />}
                  </g>
                )}
              </g>
              <PixelSprite rows={SHIELD} legend={LEGEND} x={-9} y={1} className="ag-red-shield" />
              {(activity === 'block' || activity === 'brace') && (
                <PixelSprite key={`tink-${face.activityId}`} rows={PLUS} legend={{ '#': 'ag-red-spark' }} x={-3} y={-1} className="ag-red-tink" />
              )}
            </g>
            <PixelSprite rows={LEGS} legend={LEGEND} x={-8} y={6} className="ag-red-legs" />
            <PixelSprite rows={LEGS_A} legend={LEGEND} x={-8} y={6} className="ag-red-step ag-red-step-a" />
            <PixelSprite rows={LEGS_B} legend={LEGEND} x={-8} y={6} className="ag-red-step ag-red-step-b" />
          </g>

          {activity === 'treasure' && (
            <g key={`chest-${face.activityId}`}>
              <PixelSprite rows={CHEST} legend={LEGEND} x={7} y={5} />
              <PixelSprite rows={CHEST_OPEN} legend={LEGEND} x={7} y={5} className="ag-red-chest-glow" />
              <PixelSprite rows={CHEST_LID} legend={LEGEND} x={7} y={3} className="ag-red-lid" />
              <PixelSprite rows={CHIP} legend={LEGEND} x={8} y={3} className="ag-red-chip" />
              <PixelSprite rows={PLUS} legend={{ '#': 'ag-red-spark' }} x={5} y={-7} className="ag-red-glint ag-red-glint-0" />
              <PixelSprite rows={PLUS} legend={{ '#': 'ag-red-spark' }} x={10} y={-4} className="ag-red-glint ag-red-glint-1" />
            </g>
          )}

          {activity === 'hunt' && (
            <g key={`bug-${face.activityId}`}>
              <PixelSprite rows={BUG} legend={LEGEND} x={9} y={5} className="ag-red-bug" />
              <PixelSprite rows={STAR} legend={{ '#': 'ag-red-spark' }} x={9} y={4} className="ag-red-pop" />
            </g>
          )}

          {activity === 'victory' && (
            <PixelSprite key={`glint-${face.activityId}`} rows={PLUS} legend={{ '#': 'ag-red-spark' }} x={5} y={-12} className="ag-red-glint ag-red-glint-0" />
          )}
        </g>

        {fire && (
          <g className="ag-red-fire">
            <PixelSprite rows={FLAME_A} legend={LEGEND} x={-4} y={3} className="ag-red-flame-a" />
            <PixelSprite rows={FLAME_B} legend={LEGEND} x={-4} y={3} className="ag-red-flame-b" />
            <PixelSprite rows={LOGS} legend={LEGEND} x={-4} y={6} />
          </g>
        )}

        {hearts && (
          <g key={`hp-${activity}-${face.activityId}`} className={`ag-red-hp ag-red-hp-${activity}`}>
            {[-6, -2, 2].map((x, i) => (
              <g key={x}>
                <PixelSprite rows={HEART} legend={{ '#': 'ag-red-heart-empty' }} x={x} y={-12} />
                <PixelSprite rows={HEART} legend={{ '#': 'ag-red-heart' }} x={x} y={-12} className={`ag-red-hp-full ag-red-hp-${i}`} />
              </g>
            ))}
          </g>
        )}

        {activity === 'cheer' &&
          [
            [-11, -6],
            [6, -11],
            [8, -4]
          ].map(([x, y], i) => (
            <PixelSprite key={`${face.activityId}-${i}`} rows={BIG_HEART} legend={{ '#': 'ag-red-heart' }} x={x} y={y} className={`ag-red-float ag-red-float-${i}`} />
          ))}

        {activity === 'ko' &&
          [0, 1].map((i) => <PixelSprite key={i} rows={STAR} legend={{ '#': 'ag-red-g' }} x={-4} y={-9} className={`ag-red-star ag-red-star-${i}`} />)}

        {(activity === 'ready' || activity === 'alert') && <PixelSprite key={`bang-${face.activityId}`} rows={BANG} legend={{ '#': 'ag-red-g' }} x={5} y={-12} className="ag-red-bang" />}

        {activity === 'think' &&
          [0, 1, 2].map((i) => <rect key={i} x={-3 + i * 2} y={-11} width="1" height="1" className={`ag-red-dot ag-red-dot-${i} ag-px`} />)}

        {asleep && (
          <g>
            <PixelSprite rows={ZED} legend={{ '#': 'ag-red-z' }} x={4} y={-11} className="ag-red-zed" />
            <PixelSprite rows={ZED} legend={{ '#': 'ag-red-z' }} x={4} y={-11} className="ag-red-zed ag-red-zed-2" />
          </g>
        )}
      </svg>
    </AvatarShell>
  )
}
