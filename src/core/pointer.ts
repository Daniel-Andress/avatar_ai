/**
 * One shared `pointermove` listener for every avatar on the page, throttled to one
 * update per animation frame. Each engine subscribes on start and leaves on stop.
 */
type Point = { x: number; y: number }
type Listener = (point: Point) => void

const listeners = new Set<Listener>()
let frame = 0
let pending: Point | null = null

function flush() {
  frame = 0
  const point = pending
  pending = null
  if (point) listeners.forEach((listener) => listener(point))
}

function onPointerMove(event: PointerEvent) {
  pending = { x: event.clientX, y: event.clientY }
  if (!frame) frame = requestAnimationFrame(flush)
}

export function subscribePointer(listener: Listener): () => void {
  if (typeof window === 'undefined') return () => {}
  if (listeners.size === 0) window.addEventListener('pointermove', onPointerMove, { passive: true })
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      window.removeEventListener('pointermove', onPointerMove)
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      pending = null
    }
  }
}
