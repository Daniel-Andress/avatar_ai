/**
 * Mosquito flight inside Lima's orb: never the same twice. It enters from a random edge,
 * chains varied segments (dart, drift, hover, loop) and either escapes or gets caught at
 * the center of Lima's gaze. Driven frame by frame by the engine (`ctx.frame`).
 */
import type { Bug, Gaze } from '../../../core/types'

const ROOM = 6.4
const OUTSIDE = 12.5
const FRAME_MS = 16.7

type Segment = 'dart' | 'drift' | 'hover' | 'loop'

export type FlightStep = { bug: Bug; gaze: Gaze } | { done: true; caught: boolean }

export interface MosquitoFlight {
  /** Advances the flight; `dt` is in 60 fps frames (already scaled by playback speed). */
  step(dt: number): FlightStep
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)
const clamp = (v: number) => Math.max(-1, Math.min(1, v))

function randomPoint(radius = ROOM): Gaze {
  const angle = rand(0, Math.PI * 2)
  const r = Math.sqrt(Math.random()) * radius
  return { x: Math.cos(angle) * r, y: Math.sin(angle) * r }
}

function onEdge(radius: number): Gaze {
  const angle = rand(0, Math.PI * 2)
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius }
}

export function createMosquitoFlight(): MosquitoFlight {
  const duration = rand(3200, 7800)
  const caught = Math.random() < 0.4
  let elapsed = 0
  let pos = onEdge(OUTSIDE)
  let phase: 'flying' | 'leaving' | 'caught' = 'flying'
  let segment: Segment = 'dart'
  let segmentEnds = 0
  let target = randomPoint(ROOM * 0.7)
  let speed = 0.14
  let jitter = 0.2
  let loopAngle = 0
  let loopRadius = 3
  let loopDir = 1
  let scale = 1
  let gaze: Gaze = { x: 0, y: 0 }

  const nextSegment = () => {
    const roll = Math.random()
    segment = roll < 0.3 ? 'dart' : roll < 0.6 ? 'drift' : roll < 0.82 ? 'hover' : 'loop'
    segmentEnds =
      elapsed + (segment === 'dart' ? rand(200, 500) : segment === 'hover' ? rand(250, 1200) : rand(500, 1400))
    speed = segment === 'dart' ? rand(0.14, 0.26) : segment === 'drift' ? rand(0.025, 0.07) : rand(0.05, 0.1)
    jitter = segment === 'hover' ? rand(0.25, 0.55) : rand(0.05, 0.35)
    target = segment === 'hover' ? pos : randomPoint()
    if (segment === 'loop') {
      loopRadius = rand(1.5, ROOM * 0.85)
      loopAngle = Math.atan2(pos.y, pos.x)
      loopDir = Math.random() < 0.5 ? -1 : 1
    }
  }

  nextSegment()
  segment = 'dart'
  target = randomPoint(ROOM * 0.7)

  return {
    step(dt) {
      elapsed += dt * FRAME_MS
      if (phase === 'flying') {
        if (elapsed > duration) {
          phase = caught ? 'caught' : 'leaving'
          target = caught ? { x: pos.x * 0.6, y: pos.y * 0.6 } : onEdge(OUTSIDE)
          speed = caught ? 0.12 : rand(0.12, 0.22)
          jitter = caught ? 0.08 : 0.2
        } else if (
          elapsed > segmentEnds ||
          (segment !== 'hover' && segment !== 'loop' && Math.hypot(target.x - pos.x, target.y - pos.y) < 0.5)
        ) {
          nextSegment()
        }
      }
      if (phase === 'flying' && segment === 'loop') {
        loopAngle += loopDir * 0.09 * dt
        target = { x: Math.cos(loopAngle) * loopRadius, y: Math.sin(loopAngle) * loopRadius }
      }
      const step = 1 - Math.pow(1 - speed, dt)
      pos = {
        x: pos.x + (target.x - pos.x) * step + (Math.random() - 0.5) * jitter * dt,
        y: pos.y + (target.y - pos.y) * step + (Math.random() - 0.5) * jitter * dt
      }
      const wanted = { x: clamp(pos.x / ROOM), y: clamp(pos.y / ROOM) }
      gaze = { x: gaze.x + (wanted.x - gaze.x) * 0.25, y: gaze.y + (wanted.y - gaze.y) * 0.25 }

      if (phase === 'caught') {
        scale = Math.max(0, scale - 0.035 * dt)
        if (scale <= 0) return { done: true, caught: true }
      }
      if (phase === 'leaving' && Math.hypot(pos.x, pos.y) > 11.2) return { done: true, caught: false }
      if (elapsed > duration + 6000) return { done: true, caught: false }
      return { bug: { x: pos.x, y: pos.y, scale }, gaze }
    }
  }
}
