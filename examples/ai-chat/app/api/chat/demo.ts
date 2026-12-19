import type Anthropic from '@anthropic-ai/sdk'

/**
 * Canned replies, streamed word by word like a real model would.
 * They keep the example usable without credentials, and make it cheap to record or style.
 */

interface DemoOptions {
  say: (delta: string) => void
  history: Anthropic.Beta.BetaMessageParam[]
  reason: 'no-credentials' | 'demo-mode'
  signal: AbortSignal
}

const NOTE: Record<DemoOptions['reason'], string> = {
  'no-credentials':
    'Demo mode: I found no Claude credentials, so these replies are canned. Run "ant auth login" (or put ANTHROPIC_API_KEY in .env.local) and restart to talk to Claude for real.\n\n',
  'demo-mode': 'Demo mode (DEMO_MODE=1): these replies are canned.\n\n'
}

const REPLIES: Array<{ match: RegExp; text: string }> = [
  {
    match: /\b(hi|hello|hey|hola)\b|who are you/i,
    text: 'Hi! I am the face of this chat. A moment ago I was thinking about your message; now I am talking. When I finish, I go back to my own little routines.'
  },
  {
    match: /joke|funny|laugh/i,
    text: 'Why did the CSS developer stay calm? Because every problem had a z-index high enough to sit above it. I will be here all week.'
  },
  {
    match: /stream|token|how does|how do you work/i,
    text: 'Streaming means the answer arrives in small pieces while it is still being written. The chat status is "submitted" until the first piece arrives, which is when I think, and "streaming" while the pieces keep coming, which is when I talk.'
  }
]

const FALLBACK =
  'That is a good question. In demo mode I can only pretend, but watch my face: I think while the answer is on its way and I talk while it streams in, exactly as I would with Claude.'

export async function demoReply({ say, history, reason, signal }: DemoOptions) {
  const last = history.at(-1)
  const question = typeof last?.content === 'string' ? last.content : ''
  const reply = REPLIES.find((item) => item.match.test(question))?.text ?? FALLBACK
  const text = (history.length <= 1 ? NOTE[reason] : '') + reply

  await pause(1600, signal) // the "thinking" part
  for (const piece of text.split(/(?<=\s)/)) {
    if (signal.aborted) return
    say(piece)
    await pause(35 + Math.random() * 60, signal)
  }
}

function pause(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms)
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        resolve()
      },
      { once: true }
    )
  })
}
