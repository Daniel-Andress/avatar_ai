import Anthropic from '@anthropic-ai/sdk'
import { createUIMessageStream, createUIMessageStreamResponse, generateId, type UIMessage } from 'ai'
import { demoReply } from './demo'

// Reads ANTHROPIC_API_KEY, or the profile saved by `ant auth login`.
const client = new Anthropic()
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5'

const SYSTEM =
  'You are the assistant of a small demo chat. On screen you appear as an animated character next to the conversation. ' +
  'Answer briefly, in two to four sentences unless the user asks for more, and in plain text: the chat does not render Markdown.'

export const maxDuration = 60

/**
 * The chat status that useChat() exposes is what drives the avatar:
 *  - "submitted" (thinking): the request is out and nothing has been written yet.
 *    This route writes nothing until Claude's first word, so the character thinks while Claude does.
 *  - "streaming" (speaking): from the first word until the answer ends.
 */
export async function POST(request: Request) {
  const { messages }: { messages: UIMessage[] } = await request.json()
  const history = toClaudeMessages(messages)
  const signal = request.signal

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const id = generateId()
      let open = false
      const say = (delta: string) => {
        if (!open) {
          writer.write({ type: 'text-start', id })
          open = true
        }
        writer.write({ type: 'text-delta', id, delta })
      }

      try {
        if (process.env.DEMO_MODE === '1') {
          await demoReply({ say, history, reason: 'demo-mode', signal })
        } else {
          await askClaude(history, say, signal)
        }
      } catch (error) {
        if (error instanceof Anthropic.APIUserAbortError) return // the user pressed Stop
        // No credentials at all: keep the example usable with canned replies.
        if (error instanceof Anthropic.CredentialsError && !open) {
          await demoReply({ say, history, reason: 'no-credentials', signal })
        } else {
          throw error
        }
      }

      if (open) writer.write({ type: 'text-end', id })
    },
    onError: (error) => {
      console.error(error)
      if (error instanceof Anthropic.AuthenticationError) return 'Claude rejected the credentials. Check ANTHROPIC_API_KEY or run "ant auth login" again.'
      if (error instanceof Anthropic.RateLimitError) return 'Too many requests right now. Try again in a moment.'
      return 'The answer could not be generated. Try again.'
    }
  })

  return createUIMessageStreamResponse({ stream })
}

async function askClaude(history: Anthropic.Beta.BetaMessageParam[], say: (delta: string) => void, signal: AbortSignal) {
  const stream = client.beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 16000,
      system: SYSTEM,
      // Short chat replies: low effort keeps the wait short. Raise it for harder questions.
      output_config: { effort: 'low' },
      // If the model declines for safety reasons, the API retries on a suitable fallback model in the same call.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      messages: history
    },
    { signal }
  )

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') say(event.delta.text)
  }

  const message = await stream.finalMessage()
  if (message.stop_reason === 'refusal') say('\n\n(I can’t help with that one.)')
}

/** The UI keeps text only, so that is what goes back to Claude. */
function toClaudeMessages(messages: UIMessage[]): Anthropic.Beta.BetaMessageParam[] {
  const history: Anthropic.Beta.BetaMessageParam[] = []
  for (const message of messages) {
    if (message.role !== 'user' && message.role !== 'assistant') continue
    const text = message.parts
      .map((part) => (part.type === 'text' ? part.text : ''))
      .join('')
      .trim()
    if (text) history.push({ role: message.role, content: text })
  }
  return history
}
