import { useEffect, useRef, useState } from 'react'
import { Avatar, getAvatar, type AvatarHandle } from '../../../src'
import { RECORDING, pointAt, publishScene } from './recording'

/** The README animation: part of the cast, a cursor that plays with them, and an AI at work. */
export const HERO = { width: 960, height: 280, size: 86, slot: 120 }

const CAST = ['green', 'pearl', 'cyan', 'blue', 'gold', 'teal', 'red', 'fuchsia'] as const
type Id = (typeof CAST)[number]

const centerX = (id: Id) => HERO.slot / 2 + CAST.indexOf(id) * HERO.slot
const AVATAR_Y = 112

/** Where the cursor is at each moment: [ms, x, y]. It eases between points. */
const PATH: [number, number, number][] = [
  [0, 1010, 330],
  [250, 1010, 330],
  [950, 850, 200],
  [1300, centerX('red') + 6, AVATAR_Y],
  [2000, centerX('red') + 6, AVATAR_Y],
  [2800, centerX('blue') + 10, 64],
  [3600, centerX('green') + 14, AVATAR_Y - 6],
  [3850, centerX('green') - 16, AVATAR_Y],
  [4100, centerX('green') + 18, AVATAR_Y - 6],
  [4350, centerX('green') - 16, AVATAR_Y],
  [4600, centerX('green') + 18, AVATAR_Y - 6],
  [4850, centerX('green') - 8, AVATAR_Y - 2],
  [5200, 150, 58],
  [5350, 210, 66],
  [5550, 410, 196],
  [6450, 560, 250],
  [7350, 640, 340]
]

type Status = 'thinking' | 'answering' | null
type Step = [at: number, run: (cast: Cast) => void]
interface Cast {
  get: (id: Id) => AvatarHandle | null
  click: () => void
  status: (id: Id, status: Status) => void
}

/** What happens and when. */
const STEPS: Step[] = [
  [550, (c) => c.get('teal')?.play('spell')],
  [1400, (c) => (c.click(), c.get('red')?.simulate('poke'))],
  [1700, (c) => (c.click(), c.get('red')?.simulate('poke'))],
  [2050, (c) => c.get('pearl')?.play('chime')],
  [2350, (c) => c.get('gold')?.play('burst')],
  [2650, (c) => c.status('blue', 'thinking')],
  [2950, (c) => c.get('fuchsia')?.play('split')],
  [3650, (c) => c.get('green')?.simulate('pet')],
  [4350, (c) => c.status('blue', 'answering')],
  [5450, (c) => c.get('cyan')?.simulate('dash')],
  [5950, (c) => c.status('blue', null)],
  [6050, (c) => c.get('green')?.play('chase')],
  ...CAST.map((id, index): Step => [6950 + index * 90, (c) => c.get(id)?.react('celebrate')])
]

const DURATION = 9200

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

function cursorAt(ms: number): [number, number] {
  if (ms <= PATH[0][0]) return [PATH[0][1], PATH[0][2]]
  for (let i = 1; i < PATH.length; i++) {
    const [t1, x1, y1] = PATH[i]
    const [t0, x0, y0] = PATH[i - 1]
    if (ms <= t1) {
      const k = ease((ms - t0) / (t1 - t0))
      return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k]
    }
  }
  const last = PATH[PATH.length - 1]
  return [last[1], last[2]]
}

const STATUS_TEXT: Record<Exclude<Status, null>, string> = { thinking: 'thinking', answering: 'answering' }

export function HeroScene() {
  const handles = useRef(new Map<Id, AvatarHandle>())
  const cursor = useRef<HTMLDivElement>(null)
  const [statuses, setStatuses] = useState<Partial<Record<Id, Status>>>({})
  const [clicks, setClicks] = useState<{ key: number; x: number; y: number }[]>([])

  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = []
    let frame = 0
    let position: [number, number] = cursorAt(0)

    const place = ([x, y]: [number, number]) => {
      position = [x, y]
      if (cursor.current) cursor.current.style.transform = `translate(${x}px, ${y}px)`
      pointAt(x, y)
    }

    const cast: Cast = {
      get: (id) => handles.current.get(id) ?? null,
      click: () => {
        const [x, y] = position
        const key = performance.now()
        setClicks((list) => [...list, { key, x, y }])
        timers.push(setTimeout(() => setClicks((list) => list.filter((item) => item.key !== key)), 600))
      },
      status: (id, status) => setStatuses((map) => ({ ...map, [id]: status }))
    }

    const start = () => {
      timers.forEach(clearTimeout)
      cancelAnimationFrame(frame)
      timers = []
      setStatuses({})
      const startedAt = performance.now()
      const tick = () => {
        const elapsed = performance.now() - startedAt
        place(cursorAt(elapsed))
        if (elapsed < DURATION) frame = requestAnimationFrame(tick)
      }
      tick()
      for (const [at, run] of STEPS) timers.push(setTimeout(() => run(cast), at))
      if (!RECORDING) timers.push(setTimeout(start, DURATION))
      return Date.now()
    }

    place(cursorAt(0))
    // Give every engine a moment to start and settle before the first frame.
    const ready = setTimeout(() => {
      publishScene({ ready: true, width: HERO.width, height: HERO.height, duration: DURATION, start })
      if (!RECORDING) start()
    }, 800)

    return () => {
      clearTimeout(ready)
      timers.forEach(clearTimeout)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="sc-hero" style={{ width: HERO.width, height: HERO.height }}>
      {CAST.map((id) => {
        const avatar = getAvatar(id)
        if (!avatar) return null
        const status = statuses[id] ?? null
        return (
          <div key={id} className="sc-hero-slot" style={{ width: HERO.slot }}>
            <div className="sc-hero-actor" style={{ height: HERO.size + 40 }}>
              <Avatar
                ref={(handle) => {
                  if (handle) handles.current.set(id, handle)
                  else handles.current.delete(id)
                }}
                character={avatar}
                size={HERO.size}
                autonomous={false}
                allowSleep={false}
                working={status === 'thinking'}
                speaking={status === 'answering'}
              />
            </div>
            {status ? (
              <span className="sc-hero-status">
                <span className="sc-hero-status-dot" />
                {STATUS_TEXT[status]}
              </span>
            ) : (
              <span className="sc-hero-name">{avatar.name}</span>
            )}
          </div>
        )
      })}

      {clicks.map((click) => (
        <span key={click.key} className="sc-click" style={{ left: click.x, top: click.y }} />
      ))}

      <div ref={cursor} className="sc-cursor" aria-hidden="true">
        <svg width="20" height="26" viewBox="0 0 20 26">
          <path d="M2 2 L2 21 L7 16.5 L10.5 24 L13.8 22.5 L10.4 15.2 L17 15.2 Z" fill="#ffffff" stroke="#0b0d10" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  )
}
