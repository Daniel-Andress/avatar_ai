import { useEffect } from 'react'
import { AVATARS, Avatar, getAvatar } from '../../../src'
import { SITE } from '../site'
import { pointAt, publishScene } from './recording'

/** The link preview (Open Graph and GitHub's social preview), 1280 × 640. */
export const SOCIAL = { width: 1280, height: 640 }

const GRID = ['green', 'pearl', 'teal', 'blue', 'gold', 'red', 'cyan', 'coral', 'fuchsia']

/** The site address without the protocol, as people would type it. */
const siteLabel = SITE.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')

export function SocialScene() {
  useEffect(() => {
    // Everyone looks towards the headline.
    const look = setTimeout(() => pointAt(320, 300), 300)
    const ready = setTimeout(() => publishScene({ ready: true, width: SOCIAL.width, height: SOCIAL.height, duration: 0, start: () => Date.now() }), 1500)
    return () => {
      clearTimeout(look)
      clearTimeout(ready)
    }
  }, [])

  const brand = getAvatar('green')

  return (
    <div className="sc-social" style={{ width: SOCIAL.width, height: SOCIAL.height }}>
      <div className="sc-social-text">
        <div className="sc-social-brand">
          {brand && <Avatar character={brand} size={40} autonomous={false} allowSleep={false} interactive={false} />}
          <span>Avatar AI</span>
        </div>
        <h1>Living characters for your AI assistant</h1>
        <p>
          {AVATARS.length} SVG characters with their own personality, moods and reactions. They know when your AI is thinking or
          answering.
        </p>
        <div className="sc-social-foot">
          <code>npm install {SITE.packageName}</code>
          {siteLabel && <span>{siteLabel}</span>}
        </div>
      </div>

      <div className="sc-social-stage">
        {GRID.map((id) => {
          const avatar = getAvatar(id)
          return (
            avatar && (
              <div key={id} className="sc-social-actor">
                <Avatar character={avatar} size={104} autonomous={false} allowSleep={false} interactive={false} />
              </div>
            )
          )
        })}
      </div>
    </div>
  )
}
