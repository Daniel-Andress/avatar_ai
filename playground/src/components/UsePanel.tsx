import { useState } from 'react'
import type { AvatarDefinition } from '../../../src'
import { useI18n } from '../i18n'
import { SITE } from '../site'
import { CodeBlock } from './CodePanel'

/** The two ways to take a character home: from npm, or as source code to paste and change. */
export function UsePanel({ avatar }: { avatar: AvatarDefinition }) {
  const { t, lang } = useI18n()
  const u = t.use
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')

  const download = async () => {
    if (!__DOWNLOADS__) return
    setState('busy')
    try {
      // The library's sources travel in their own chunk: only someone who downloads loads them.
      const { characterZip } = await import('../download/character')
      const url = URL.createObjectURL(new Blob([characterZip(avatar, lang)], { type: 'application/zip' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `avatar-ai-${avatar.name.toLowerCase()}.zip`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 2000)
      setState('idle')
    } catch {
      setState('failed')
    }
  }

  return (
    <section className="pg-card pg-use">
      <h2>{u.title(avatar.name)}</h2>
      <div className="pg-use-ways">
        <div className="pg-use-way">
          <h3>{u.npmTitle}</h3>
          <p className="pg-muted">{u.npmText(avatar.name)}</p>
          <CodeBlock code={`npm install ${SITE.packageName}`} />
        </div>
        <div className="pg-use-way">
          <h3>{u.zipTitle}</h3>
          <p className="pg-muted">{u.zipText(avatar.name)}</p>
          {__DOWNLOADS__ ? (
            <div className="pg-use-download">
              <button type="button" className="pg-button pg-button-primary" disabled={state === 'busy'} onClick={download}>
                <DownloadIcon />
                {state === 'busy' ? u.preparing : u.download(avatar.name)}
              </button>
              {state === 'failed' && <span className="pg-use-error" role="alert">{u.failed}</span>}
            </div>
          ) : (
            <p className="pg-use-offline">
              {u.offline}{' '}
              {SITE.siteUrl && (
                <a href={`${SITE.siteUrl}#/playground/${avatar.id}`} target="_blank" rel="noreferrer">
                  {u.offlineLink} ↗
                </a>
              )}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  )
}
