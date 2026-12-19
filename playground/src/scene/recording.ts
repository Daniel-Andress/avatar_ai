/**
 * What `scripts/media.mjs` reads from a scene: whether it is ready to be captured, how long it runs
 * and how to start it. Opened by hand (without `?record`), a scene starts by itself and loops.
 */
export interface SceneControl {
  ready: boolean
  /** Size of the capture, in CSS pixels. */
  width: number
  height: number
  /** Length of one run, in milliseconds (0 for a still image). */
  duration: number
  /** Starts one run and returns the page clock (`Date.now()`) at its first frame. */
  start: () => number
}

declare global {
  interface Window {
    __scene?: SceneControl
  }
}

export const RECORDING = new URLSearchParams(window.location.search).has('record')

export function publishScene(control: SceneControl) {
  window.__scene = control
}

/** Moves every avatar's eyes as if the real pointer were at (x, y). */
export function pointAt(x: number, y: number) {
  window.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y }))
}
