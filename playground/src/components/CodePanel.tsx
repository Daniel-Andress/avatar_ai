import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'

export interface CodeTab {
  id: string
  label: string
  code: string
}

/** Copies text to the clipboard; `copied` stays on for a moment after it worked. */
function useCopy(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])
  const copy = (text: string) => {
    navigator.clipboard.writeText(text).then(
      () => setCopied(true),
      () => setCopied(false)
    )
  }
  return [copied, copy]
}

/** Tabbed, copyable snippet with light syntax coloring (no dependency). */
export function CodePanel({ tabs }: { tabs: CodeTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id)
  const [copied, copyText] = useCopy()
  const { t } = useI18n()
  const tab = tabs.find((item) => item.id === active) ?? tabs[0]
  const copy = () => copyText(tab.code)

  return (
    <div className="pg-code">
      <div className="pg-code-bar">
        <div className="pg-tabs" role="tablist">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === tab.id}
              className={item.id === tab.id ? 'is-active' : undefined}
              onClick={() => setActive(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button type="button" className="pg-button pg-button-ghost pg-button-sm" onClick={copy}>
          {copied ? t.code.copied : t.code.copy}
        </button>
      </div>
      <pre>
        <code>{highlight(tab.code)}</code>
      </pre>
    </div>
  )
}

/** A short copyable snippet without tabs, such as an install command. */
export function CodeBlock({ code, className }: { code: string; className?: string }) {
  const [copied, copy] = useCopy()
  const { t } = useI18n()
  return (
    <div className={`pg-code pg-code-block${className ? ` ${className}` : ''}`}>
      <pre>
        <code>{highlight(code)}</code>
      </pre>
      <button type="button" className="pg-button pg-button-ghost pg-button-sm" onClick={() => copy(code)}>
        {copied ? t.code.copied : t.code.copy}
      </button>
    </div>
  )
}

const TOKEN = /(\/\/[^\n]*)|('[^'\n]*'|"[^"\n]*")|\b(import|from|export|function|const|return|true|false)\b|(<\/?[A-Z][\w.]*|\/?>)|(\b\d+(?:\.\d+)?\b)/g

function highlight(code: string) {
  const parts: React.ReactNode[] = []
  let last = 0
  for (const match of code.matchAll(TOKEN)) {
    const index = match.index ?? 0
    if (index > last) parts.push(code.slice(last, index))
    const kind = match[1] ? 'comment' : match[2] ? 'string' : match[3] ? 'keyword' : match[4] ? 'tag' : 'number'
    parts.push(
      <span key={index} className={`tok-${kind}`}>
        {match[0]}
      </span>
    )
    last = index + match[0].length
  }
  if (last < code.length) parts.push(code.slice(last))
  return parts
}
