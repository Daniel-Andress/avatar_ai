import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PixelSprite, pixelEllipse, pixelPaths, pixelText, pixelTextWidth } from '../src'

describe('pixel helpers', () => {
  it('merges horizontal runs into one path per pixel character', () => {
    const paths = pixelPaths(['.aab', 'aa..'])
    expect(paths.a).toBe('M1 0h2v1h-2zM0 1h2v1h-2z')
    expect(paths.b).toBe('M3 0h1v1h-1z')
    expect(paths['.']).toBeUndefined()
  })

  it('caches compiled sprites per rows array', () => {
    const rows = ['#.#']
    expect(pixelPaths(rows)).toBe(pixelPaths(rows))
  })

  it('draws only the characters in the legend, positioned on an inner group', () => {
    const html = renderToString(
      <svg>
        <PixelSprite rows={['ab']} legend={{ a: 'skin' }} x={-2} y={3} className="bob" />
      </svg>
    )
    expect(html).toContain('class="ag-px bob"')
    expect(html).toContain('transform="translate(-2 3)"')
    expect(html).toContain('class="skin"')
    expect(html).not.toContain('M1 0')
  })

  it('writes captions in a 3×5 font', () => {
    const rows = pixelText('KO')
    expect(rows).toHaveLength(5)
    expect(pixelTextWidth('KO')).toBe(7)
    expect(rows[0]).toBe('#.#.###')
  })

  it('builds symmetric ellipses', () => {
    const ring = pixelEllipse(9, 9)
    expect(ring).toHaveLength(9)
    for (const row of ring) expect(row).toBe([...row].reverse().join(''))
    expect(pixelEllipse(5, 5, true)[2]).toBe('#####')
  })
})
