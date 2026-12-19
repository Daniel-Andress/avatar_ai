import { createRoot } from 'react-dom/client'
import { HeroScene } from './HeroScene'
import { SocialScene } from './SocialScene'
import './scene.css'

/**
 * The scenes `npm run media` turns into the README animation and the link preview image. Each is
 * picked by the hash: `scene.html#hero`, `scene.html#social`.
 */
const SCENES = { hero: HeroScene, social: SocialScene }
type SceneName = keyof typeof SCENES

const requested = window.location.hash.slice(1)
const name: SceneName = requested in SCENES ? (requested as SceneName) : 'hero'
const Scene = SCENES[name]

createRoot(document.getElementById('scene')!).render(<Scene />)
