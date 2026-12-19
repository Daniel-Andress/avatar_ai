import { describe, expect, it } from 'vitest'
import { AVATARS } from '../src'
import { characterFiles } from '../playground/src/download/character'
import { crc32, createZip } from '../playground/src/download/zip'

const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}\/[^'"]+)['"]/g

function resolveIn(paths: Set<string>, from: string, spec: string) {
  const parts = from.split('/').slice(0, -1)
  for (const part of spec.split('/')) {
    if (part === '..') parts.pop()
    else if (part !== '.') parts.push(part)
  }
  const base = parts.join('/')
  return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((candidate) => paths.has(candidate))
}

/** A downloaded character must work on its own, and carry nothing from the rest of the cast. */
describe('character download', () => {
  it.each(AVATARS.map((avatar) => [avatar.id, avatar] as const))('%s is self-contained', (id, avatar) => {
    const files = characterFiles(avatar, 'es')
    const paths = new Set(files.map((file) => file.path))

    const avatarFolders = new Set([...paths].map((path) => /^avatar-ai\/avatars\/([^/]+)\//.exec(path)?.[1]).filter(Boolean))
    expect([...avatarFolders]).toEqual([`${id}_avatar`])
    expect(paths.has('avatar-ai/registry.ts')).toBe(false)
    for (const required of ['avatar-ai/index.ts', 'avatar-ai/core.ts', 'avatar-ai/README.md', 'avatar-ai/LICENSE']) {
      expect(paths.has(required), required).toBe(true)
    }

    for (const file of files) expect(file.text.trim().length, `${file.path} is empty`).toBeGreaterThan(0)

    for (const file of files.filter((entry) => /\.tsx?$/.test(entry.path))) {
      for (const [, spec] of file.text.matchAll(IMPORT)) {
        expect(resolveIn(paths, file.path, spec), `${file.path} imports ${spec}`).toBeDefined()
      }
    }
  })

  it('writes a ZIP that lists every file', () => {
    const zip = createZip([
      { path: 'a/one.txt', text: 'hola' },
      { path: 'a/two.txt', text: 'ñandú' }
    ])
    const view = new DataView(zip.buffer)
    expect(view.getUint32(0, true)).toBe(0x04034b50)
    const end = zip.length - 22
    expect(view.getUint32(end, true)).toBe(0x06054b50)
    expect(view.getUint16(end + 10, true)).toBe(2)
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })
})
