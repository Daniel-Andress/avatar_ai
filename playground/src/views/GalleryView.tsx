import { useState } from 'react'
import { AVATARS, Avatar, type AvatarDefinition, type Energy } from '../../../src'
import { Segmented, Slider, Toggle } from '../components/controls'
import { energyOptions } from '../components/energy'
import { GROUPS } from '../catalog'
import { useI18n } from '../i18n'

/** The whole cast alive at once, sharing the same settings. */
export function GalleryView({ onOpen }: { onOpen: (id: string) => void }) {
  const [size, setSize] = useState(72)
  const [energy, setEnergy] = useState<Energy>('normal')
  const [roam, setRoam] = useState(true)
  const [working, setWorking] = useState(false)
  const { t } = useI18n()
  const p = t.playground

  return (
    <div className="pg-page">
      <header className="pg-page-head">
        <div>
          <h1>{t.gallery.title}</h1>
          <p>{t.gallery.subtitle(AVATARS.length)}</p>
        </div>
        <div className="pg-toolbar">
          <div className="pg-toolbar-slider">
            <Slider label={p.size} value={size} min={32} max={120} step={4} format={(v) => `${v}px`} onChange={setSize} />
          </div>
          <Segmented label={p.energy} value={energy} options={energyOptions(t)} onChange={setEnergy} />
          <div className="pg-toolbar-toggles">
            <Toggle label={p.roam} checked={roam} onChange={setRoam} />
            <Toggle label={p.working} checked={working} onChange={setWorking} />
          </div>
        </div>
      </header>

      {GROUPS.map((group) => (
        <section key={group.style} className="pg-gallery-group">
          <h2>{t.styles[group.style]}</h2>
          <div className="pg-gallery">
            {group.items.map((avatar) => (
              <GalleryCard
                key={avatar.id}
                avatar={avatar}
                size={size}
                energy={energy}
                roam={roam}
                working={working}
                onOpen={() => onOpen(avatar.id)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

interface CardProps {
  avatar: AvatarDefinition
  size: number
  energy: Energy
  roam: boolean
  working: boolean
  onOpen: () => void
}

function GalleryCard({ avatar, size, energy, roam, working, onOpen }: CardProps) {
  const i18n = useI18n()
  const { t } = i18n
  const text = i18n.text(avatar)
  const signatureId = avatar.personality.signature
  const signature = signatureId ? i18n.habit(avatar, signatureId) : undefined
  return (
    <article className="pg-card pg-gallery-card" style={{ '--pg-accent-local': avatar.accentColor } as React.CSSProperties}>
      <div className="pg-gallery-stage">
        <Avatar character={avatar} size={size} roam={roam ? Math.min(220, size * 3) : false} energy={energy} working={working} />
      </div>
      <div className="pg-gallery-body">
        <div className="pg-gallery-title">
          <h3>{avatar.name}</h3>
          {signature && <span className="pg-badge pg-badge-accent" title={t.signature}>{signature}</span>}
        </div>
        <p className="pg-muted">{text.tagline}</p>
        <div className="pg-chips">
          {text.traits.slice(0, 3).map((trait) => (
            <span key={trait} className="pg-chip">{trait}</span>
          ))}
        </div>
        <button type="button" className="pg-button pg-button-block" onClick={onOpen}>
          {t.gallery.open}
        </button>
      </div>
    </article>
  )
}
