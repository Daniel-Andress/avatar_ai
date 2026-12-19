import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { AvatarEngine, type AvatarEngineOptions } from '../core/engine'
import type { InteractionId, Personality, ReactionId } from '../core/personality'
import type { AvatarFace, Mood } from '../core/types'

export type AvatarBrainOptions = AvatarEngineOptions

export interface AvatarBrain {
  face: AvatarFace
  /** Attach to the element the character is drawn in (`rootRef` of a character component). */
  ref: (element: HTMLElement | null) => void
  react: (reaction: ReactionId) => void
  /** Plays one of the character's habits by id. */
  play: (habitId: string) => void
  /** Fakes a pointer interaction (poke, pet, approach, gust). */
  simulate: (interaction: InteractionId) => void
  getMood: () => Mood
  engine: AvatarEngine
}

/**
 * Gives a personality a running brain. Changing `personality` creates a new brain;
 * every option can change at any time.
 */
export function useAvatarBrain(personality: Personality, options: AvatarBrainOptions = {}): AvatarBrain {
  const onActivity = useRef(options.onActivity)
  onActivity.current = options.onActivity

  const engine = useMemo(
    () => new AvatarEngine(personality, { ...options, onActivity: (event) => onActivity.current?.(event) }),
    // One engine per personality; later option changes go through setOptions below.
    [personality]
  )

  useEffect(() => {
    engine.start()
    return () => engine.stop()
  }, [engine])

  const {
    speed,
    energy,
    working,
    speaking,
    autonomous,
    interactive,
    trackPointer,
    allowSleep,
    roam,
    reducedMotion,
    onCursor
  } = options

  useEffect(() => {
    engine.setOptions({
      speed,
      energy,
      working,
      speaking,
      autonomous,
      interactive,
      trackPointer,
      allowSleep,
      roam,
      reducedMotion,
      onCursor
    })
  }, [engine, speed, energy, working, speaking, autonomous, interactive, trackPointer, allowSleep, roam, reducedMotion, onCursor])

  const face = useSyncExternalStore(engine.subscribe, engine.getFace, engine.getFace)

  return useMemo(
    () => ({
      face,
      ref: engine.attach,
      react: engine.react,
      play: engine.play,
      simulate: engine.simulate,
      getMood: engine.getMood,
      engine
    }),
    [engine, face]
  )
}
