import type { CSSProperties } from 'react'
import './avatar-retro.css'

/**
 * Pixel-art helpers for retro characters. A sprite is a list of rows in which each character is
 * one pixel: '.' or ' ' are transparent and every other character is mapped to a CSS class, so
 * colors still come from the palette (`--ag-c-*`) and stay customizable.
 *
 * ```tsx
 * const HEART = ['.#.#.', '#####', '.###.', '..#..']
 * <PixelSprite rows={HEART} legend={{ '#': 'my-heart' }} x={-2.5} y={-2} />
 * ```
 */
export type PixelLegend = Readonly<Record<string, string>>

const compiled = new WeakMap<readonly string[], Readonly<Record<string, string>>>()

/** One SVG path per pixel character, with horizontal runs merged. Cached per rows array. */
export function pixelPaths(rows: readonly string[]): Readonly<Record<string, string>> {
  const cached = compiled.get(rows)
  if (cached) return cached
  const paths: Record<string, string> = {}
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const pixel = row[x]
      let end = x + 1
      while (end < row.length && row[end] === pixel) end++
      if (pixel !== '.' && pixel !== ' ') paths[pixel] = `${paths[pixel] ?? ''}M${x} ${y}h${end - x}v1h${x - end}z`
      x = end
    }
  })
  compiled.set(rows, paths)
  return paths
}

export interface PixelSpriteProps {
  rows: readonly string[]
  /** CSS class of each pixel character; characters missing here are not drawn. */
  legend: PixelLegend
  /** Drawing position of the top-left pixel. */
  x?: number
  y?: number
  /** Size of one pixel in drawing units (default 1). */
  pixel?: number
  className?: string
  style?: CSSProperties
}

/**
 * Draws a sprite with crisp, square pixels. `className` and `style` go on an outer group and the
 * position on an inner one, so a CSS animation of `transform` moves the sprite from where it is.
 */
export function PixelSprite({ rows, legend, x = 0, y = 0, pixel = 1, className, style }: PixelSpriteProps): React.JSX.Element {
  const paths = pixelPaths(rows)
  const transform = [x || y ? `translate(${x} ${y})` : '', pixel !== 1 ? `scale(${pixel})` : ''].filter(Boolean).join(' ')
  return (
    <g className={className ? `ag-px ${className}` : 'ag-px'} style={style}>
      <g transform={transform || undefined}>
        {Object.entries(paths).map(([key, d]) => (legend[key] ? <path key={key} d={d} className={legend[key]} /> : null))}
      </g>
    </g>
  )
}

const ellipses = new Map<string, readonly string[]>()

/** Rows of a pixel ellipse ('#' = ink): its outline, or the whole disc when `filled`. */
export function pixelEllipse(width: number, height: number, filled = false): readonly string[] {
  const key = `${width}x${height}${filled ? 'f' : ''}`
  const cached = ellipses.get(key)
  if (cached) return cached
  const rx = width / 2
  const ry = height / 2
  const outside = (x: number, y: number) => ((x + 0.5 - rx) / rx) ** 2 + ((y + 0.5 - ry) / ry) ** 2 > 1
  const rows: string[] = []
  for (let y = 0; y < height; y++) {
    let row = ''
    for (let x = 0; x < width; x++) {
      const edge = outside(x - 1, y) || outside(x + 1, y) || outside(x, y - 1) || outside(x, y + 1)
      row += outside(x, y) ? '.' : filled || edge ? '#' : '.'
    }
    rows.push(row)
  }
  ellipses.set(key, rows)
  return rows
}

/** 3×5 pixel font for the little captions retro characters show ("LV UP", "KO", "Z"…). */
const FONT: Record<string, readonly string[]> = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  E: ['###', '#..', '##.', '#..', '###'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'],
  L: ['#..', '#..', '#..', '#..', '###'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  Z: ['###', '..#', '.#.', '#..', '###'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'],
  '?': ['##.', '..#', '.#.', '...', '.#.'],
  '+': ['...', '.#.', '###', '.#.', '...'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '.': ['...', '...', '...', '...', '.#.']
}

const texts = new Map<string, readonly string[]>()

/** Rows for `text` in the 3×5 pixel font ('#' = ink), one blank column between letters. */
export function pixelText(text: string): readonly string[] {
  const cached = texts.get(text)
  if (cached) return cached
  const rows = ['', '', '', '', '']
  ;[...text.toUpperCase()].forEach((char, index) => {
    const glyph = char === ' ' ? ['..', '..', '..', '..', '..'] : FONT[char] ?? FONT['?']
    for (let r = 0; r < 5; r++) rows[r] += (index ? '.' : '') + glyph[r]
  })
  texts.set(text, rows)
  return rows
}

/** Width in pixels of `text` drawn with `pixelText`. */
export const pixelTextWidth = (text: string): number => pixelText(text)[0].length
