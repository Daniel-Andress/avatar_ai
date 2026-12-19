'use client'

import { useChat } from '@ai-sdk/react'
import type { ChatStatus } from 'ai'
import { Avatar, type AvatarDefinition, type AvatarHandle } from 'avatar-ai/core'
import { cyanAvatar } from 'avatar-ai/avatars/cyan'
import { greenAvatar } from 'avatar-ai/avatars/green'
import { tealAvatar } from 'avatar-ai/avatars/teal'
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'

/** Only the characters imported here reach the bundle. */
const CAST: AvatarDefinition[] = [greenAvatar, cyanAvatar, tealAvatar]

const STATUS_TEXT: Record<ChatStatus, string> = {
  ready: 'Listening',
  submitted: 'Thinking…',
  streaming: 'Answering…',
  error: 'Something went wrong'
}

const SUGGESTIONS = ['Hi! Who are you?', 'Tell me a short joke about CSS', 'How does streaming work?']

export default function ChatPage() {
  const avatar = useRef<AvatarHandle>(null)
  const end = useRef<HTMLDivElement>(null)
  const [character, setCharacter] = useState(CAST[0])
  const [input, setInput] = useState('')

  const { messages, sendMessage, regenerate, status, stop, error } = useChat({
    onError: () => avatar.current?.react('alert')
  })

  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [messages, status])

  function send(text: string) {
    const value = text.trim()
    if (!value || busy) return
    void sendMessage({ text: value })
    setInput('')
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send(input)
  }

  return (
    <main className="chat">
      <header className="chat-head">
        <div className="chat-stage">
          {/* The whole integration: the chat status drives the character. */}
          <Avatar
            ref={avatar}
            character={character}
            size={92}
            working={status === 'submitted'}
            speaking={status === 'streaming'}
          />
        </div>
        <div className="chat-who">
          <h1>{character.name}</h1>
          <p className="chat-status" data-status={status}>
            <span className="chat-status-dot" aria-hidden="true" />
            {STATUS_TEXT[status]}
          </p>
        </div>
        <div className="chat-cast" role="group" aria-label="Character">
          {CAST.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === character.id}
              onClick={() => setCharacter(item)}
              style={{ '--swatch': item.accentColor } as CSSProperties}
            >
              <span className="chat-swatch" aria-hidden="true" />
              {item.name}
            </button>
          ))}
        </div>
      </header>

      <section className="chat-log" aria-live="polite">
        {messages.length === 0 && (
          <div className="chat-empty">
            <p>
              Say something to {character.name}. It thinks while the answer is generated and talks while it streams.
            </p>
            <div className="chat-suggestions">
              {SUGGESTIONS.map((text) => (
                <button key={text} type="button" onClick={() => send(text)}>
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div key={message.id} className="chat-message" data-role={message.role}>
            {message.parts.map((part, index) => (part.type === 'text' ? <span key={index}>{part.text}</span> : null))}
          </div>
        ))}

        {error && (
          <div className="chat-error" role="alert">
            <span>{error.message || 'The answer could not be generated.'}</span>
            <button type="button" onClick={() => void regenerate()}>
              Try again
            </button>
          </div>
        )}
        <div ref={end} />
      </section>

      <form className="chat-composer" onSubmit={onSubmit}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={`Message ${character.name}`}
          aria-label="Message"
          autoFocus
        />
        {busy ? (
          <button type="button" onClick={() => void stop()}>
            Stop
          </button>
        ) : (
          <button type="submit" disabled={!input.trim()}>
            Send
          </button>
        )}
      </form>

      <p className="chat-foot">
        <a href="https://github.com/Daniel-Andress/avatar_ai">avatar-ai</a> · AI SDK · Claude
      </p>
    </main>
  )
}
