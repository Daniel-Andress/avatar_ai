// Builds the npm package into dist/: one ES module per source file (so an app only carries the
// characters it imports), type declarations next to them and each character's CSS where its
// module imports it. Run with `npm run build:lib`.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'src')
const dist = join(root, 'dist')

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
}

rmSync(dist, { recursive: true, force: true })
execFileSync(process.execPath, [join(root, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', join(root, 'tsconfig.build.json')], {
  stdio: 'inherit'
})

// Style sheets are imported by the modules next to them.
for (const file of walk(src).filter((path) => path.endsWith('.css'))) {
  cpSync(file, join(dist, relative(src, file)))
}

// Node and strict ESM resolvers need full paths: './engine' becomes './engine.js' and a folder
// becomes its index.js. Bundlers accept both, so this only widens where the package works.
const SPECIFIER = /(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}\/[^'"]*)\2/g
let rewritten = 0
for (const file of walk(dist).filter((path) => /\.(js|d\.ts)$/.test(path))) {
  let code = readFileSync(file, 'utf8')
  // A style sheet means nothing to the types, and a consumer's compiler would look for its declaration.
  if (file.endsWith('.d.ts')) code = code.replace(/^import\s+['"][^'"]+\.css['"];?\r?\n/gm, '')
  const next = code.replace(SPECIFIER, (match, lead, quote, spec) => {
    if (/\.(js|css|json)$/.test(spec)) return match
    const base = resolve(dirname(file), spec)
    const target = existsSync(`${base}.js`) ? `${spec}.js` : existsSync(join(base, 'index.js')) ? `${spec}/index.js` : null
    if (!target) throw new Error(`build-lib: cannot resolve "${spec}" from ${relative(dist, file)}`)
    rewritten++
    return `${lead}${quote}${target}${quote}`
  })
  writeFileSync(file, next)
}

const files = walk(dist)
console.log(`dist/: ${files.filter((f) => f.endsWith('.js')).length} modules, ${files.filter((f) => f.endsWith('.css')).length} style sheets, ${rewritten} imports made explicit`)
