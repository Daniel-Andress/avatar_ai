/**
 * Records the README animation and the link preview image from the scenes in playground/scene.html.
 *
 *   npm run media             both
 *   npm run media -- hero     docs/media/hero.gif
 *   npm run media -- social   playground/public/social.png
 *
 * Needs Chrome or Edge (set CHROME_PATH if it is somewhere else) and ffmpeg on the PATH.
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'

const ROOT = path.resolve(import.meta.dirname, '..')
const FPS = 20
const OUTPUT = {
  hero: path.join(ROOT, 'docs/media/hero.gif'),
  social: path.join(ROOT, 'playground/public/social.png')
}

const BROWSERS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge'
]

function fail(message) {
  console.error(`media: ${message}`)
  process.exit(1)
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Opens a scene and sizes the page to it (each scene says how big it is). */
async function openScene(browser, base, name) {
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 })
  await page.goto(`${base}scene.html?record#${name}`, { waitUntil: 'networkidle0' })
  await page.waitForFunction(() => window.__scene?.ready, { timeout: 20000 })
  const size = await page.evaluate(() => ({ width: window.__scene.width, height: window.__scene.height }))
  await page.setViewport({ ...size, deviceScaleFactor: 1 })
  await sleep(300)
  return { page, size }
}

async function recordSocial(browser, base) {
  const { page } = await openScene(browser, base, 'social')
  fs.mkdirSync(path.dirname(OUTPUT.social), { recursive: true })
  await page.screenshot({ path: OUTPUT.social, type: 'png' })
  await page.close()
  report(OUTPUT.social)
}

async function recordHero(browser, base) {
  const { page, size } = await openScene(browser, base, 'hero')
  const duration = await page.evaluate(() => window.__scene.duration)
  const client = await page.createCDPSession()
  const frames = []
  client.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    frames.push({ at: metadata.timestamp * 1000, data })
    client.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
  })
  await client.send('Page.startScreencast', { format: 'png', everyNthFrame: 1, maxWidth: size.width, maxHeight: size.height })
  await sleep(400)
  const startedAt = await page.evaluate(() => window.__scene.start())
  await sleep(duration + 300)
  await client.send('Page.stopScreencast')
  await page.close()

  // The screencast sends a frame whenever the page changes; resample it to a steady frame rate.
  const total = Math.round((duration / 1000) * FPS)
  if (frames.length < total / 3) fail(`only ${frames.length} frames were captured for ${total}; is the machine busy?`)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'avatar-ai-hero-'))
  let cursor = 0
  for (let index = 0; index < total; index++) {
    const at = startedAt + (index * 1000) / FPS
    while (cursor + 1 < frames.length && frames[cursor + 1].at <= at) cursor++
    fs.writeFileSync(path.join(dir, `f${String(index).padStart(5, '0')}.png`), Buffer.from(frames[cursor].data, 'base64'))
  }

  fs.mkdirSync(path.dirname(OUTPUT.hero), { recursive: true })
  const ffmpeg = spawnSync(
    'ffmpeg',
    [
      '-y', '-loglevel', 'error',
      '-framerate', String(FPS),
      '-i', path.join(dir, 'f%05d.png'),
      '-vf', 'split[a][b];[a]palettegen=max_colors=192:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
      '-loop', '0',
      OUTPUT.hero
    ],
    { stdio: 'inherit' }
  )
  fs.rmSync(dir, { recursive: true, force: true })
  if (ffmpeg.error) fail('ffmpeg was not found on the PATH')
  if (ffmpeg.status !== 0) fail('ffmpeg could not build the GIF')
  report(OUTPUT.hero, `${total} frames at ${FPS} fps from ${frames.length} captured`)
}

function report(file, detail = '') {
  const kb = (fs.statSync(file).size / 1024).toFixed(0)
  console.log(`${path.relative(ROOT, file)}: ${kb} KB${detail ? ` (${detail})` : ''}`)
}

const wanted = process.argv.slice(2)
const jobs = wanted.length ? wanted : ['hero', 'social']
for (const job of jobs) if (!(job in OUTPUT)) fail(`unknown scene "${job}" (use hero or social)`)

const executablePath = BROWSERS.find((candidate) => candidate && fs.existsSync(candidate))
if (!executablePath) fail('no Chrome or Edge found; set CHROME_PATH to its executable')

process.chdir(ROOT)
const server = await createServer({ configFile: path.join(ROOT, 'vite.config.ts'), logLevel: 'warn', server: { port: 5199 } })
await server.listen()
const base = server.resolvedUrls.local[0]
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--hide-scrollbars', '--mute-audio'] })
try {
  for (const job of jobs) await (job === 'hero' ? recordHero : recordSocial)(browser, base)
} finally {
  await browser.close()
  await server.close()
}
