# Chat with Claude, with a living character

A small Next.js chat. While Claude works out the answer, the character **thinks**. While the answer streams in, it **talks**. When it finishes, it goes back to its own routines.

- UI: [`useChat`](https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-chat) from the Vercel AI SDK.
- Server: the official Anthropic SDK (`@anthropic-ai/sdk`). It streams Claude's answer into the AI SDK's UI message stream.
- Character: [`avatar-ai`](https://www.npmjs.com/package/avatar-ai). Only the three characters the page imports reach the bundle.

## Run it

```bash
cd examples/ai-chat
npm install
npm run dev
```

Open http://localhost:3000.

**Without credentials** it starts in demo mode: the replies are canned, but the character behaves the same. To talk to Claude, sign in once with the [Anthropic CLI](https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart):

```bash
ant auth login   # or put ANTHROPIC_API_KEY in .env.local
```

Then restart `npm run dev`. On a server (Vercel or similar), set `ANTHROPIC_API_KEY` in its environment variables.

| Variable | Default | What it does |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | — | API key from the Claude Console. Not needed after `ant auth login`. |
| `ANTHROPIC_MODEL` | `claude-opus-5-5` | The model that answers. |
| `DEMO_MODE` | — | `1` forces the canned replies, even with credentials. Useful for recording or styling without spending tokens. |

## The whole trick

`useChat` gives you a `status`. Two of its values are the two states the character needs:

```tsx
const { messages, sendMessage, status } = useChat()

<Avatar
  character={greenAvatar}
  working={status === 'submitted'}  // the request is out, no words yet: it thinks
  speaking={status === 'streaming'} // words are arriving: it talks
/>
```

The status changes to `streaming` with the first piece the server sends. `app/api/chat/route.ts` writes nothing until Claude's first word, so the character keeps thinking for as long as Claude does. (With `streamText` instead, pass `sendReasoning: false` to `toUIMessageStreamResponse()`, or the reasoning will count as that first piece.)

On top of that, the page calls `avatar.current?.react('alert')` when a request fails. The same handle has `celebrate`, `greet` and the rest (see the [main README](../../README.md#controlling-it-from-your-code)).

## Files

| File | What it has |
| --- | --- |
| `app/page.tsx` | The chat: `useChat`, the character and a character picker. |
| `app/api/chat/route.ts` | Streams Claude's answer with `@anthropic-ai/sdk` into `createUIMessageStream`. Falls back to demo mode when there are no credentials. |
| `app/api/chat/demo.ts` | The canned replies, streamed word by word. |
| `next.config.ts` | `transpilePackages: ['avatar-ai']`, so Next bundles the characters' CSS on the server too. |

## Notes

- The route sends `effort: 'low'`: chat answers come back sooner. Raise it for harder questions.
- It also turns on server-side fallbacks (`fallbacks: 'default'`): if the model declines a request for safety reasons, the API retries on a suitable model in the same call.
- The UI keeps only text, so only text goes back to Claude on the next turn.
