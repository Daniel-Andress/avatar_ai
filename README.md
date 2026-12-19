# Avatar AI

[![npm](https://img.shields.io/npm/v/avatar-ai?label=npm&color=4f46e5)](https://www.npmjs.com/package/avatar-ai) [![Website](https://img.shields.io/badge/website-try%20it-4f46e5)](https://daniel-andress.github.io/avatar_ai/) [![License](https://img.shields.io/badge/license-MIT%20engine%20%2B%20free%20characters-555)](https://github.com/Daniel-Andress/avatar_ai/blob/main/LICENSE)

<a href="https://daniel-andress.github.io/avatar_ai/"><img src="https://raw.githubusercontent.com/Daniel-Andress/avatar_ai/main/docs/media/hero.gif" alt="Eight Avatar AI characters on a dark stage: a cursor pokes the knight, pets the green orb and swipes past the cloud, while the robot thinks and then answers" width="960"></a>

Living SVG characters for AI assistants and chat UIs. Each one has its own personality: moods, habits, ways of moving and reactions to the pointer. Drop one in with a single line and tell it when your assistant is thinking or talking; it does the rest.

```tsx
<Avatar character="green" size={48} working={isThinking} speaking={isStreaming} />
```

- **A personality per character.** Lima bounces around chasing mosquitoes and gets dizzy if you poke it too much. Sweep glides around sweeping the floor and nods to lo-fi. Nube drifts, daydreams and would rather be asleep. Kilo, an 8-bit knight-bot, patrols, hunts bugs and gets knocked out if you overdo it.
- **Three families.** Minimalist (soft, quiet shapes), expressive (cartoon faces with props) and retro (real pixel art, animated in whole pixels like 8 and 16-bit games).
- **Moods that build up.** Ignored, a character gets bored, drowsy and falls asleep. Poked too often it loses its temper. Played with, it gets excited and livelier.
- **Pointer interactions.** It notices you, follows the cursor with its eyes and reacts to clicks (pokes), strokes (petting) and fast swipes (gusts of wind).
- **Fully customizable.** Size, speed, energy, colors, room to roam and every behavior can be changed. The personality comes along at any size.
- **Lightweight.** Pure SVG and CSS, no runtime dependencies besides React. One shared pointer listener per page, and it pauses while off screen or in a background tab.
- **Accessible.** `role="img"` with a label, and it respects `prefers-reduced-motion`.

**Try it:** [daniel-andress.github.io/avatar_ai](https://daniel-andress.github.io/avatar_ai/) has a home page, the studio (try every character, change its settings and copy the code or download it), the gallery, a mock chat and a [step-by-step guide](https://daniel-andress.github.io/avatar_ai/#/guide) (install, connect it to your chat, customize it, frameworks and common problems). It is in Spanish by default, with an ES/EN switch in the top bar. Locally, `npm run dev` opens the same site, and `npm run build:demo` builds it as a single file that works offline (`demo/index.html`).

## The cast

| ID | Name | Personality | Moves | What makes it unique |
| --- | --- | --- | --- | --- |
| `green` | **Lima** | Curious, hyperactive, affectionate | Bounces and hops around | Chases mosquitoes, blushes when petted, gets dizzy if you poke it too much |
| `purple` | **Sweep** | Chill, lazy, unflappable, music lover | Glides side to side, sweeping | Sweeps the floor, vibes to lo-fi, barely anything fazes it |
| `cyan` | **Nube** | Sleepy, dreamy, gentle | Floats and drifts with the wind | Rains when annoyed, makes rainbows when petted, a gust blows it away |
| `obsidian` | **Noir** | Mysterious, cool, aloof | Prowls slowly and teleports | Vanishes and reappears elsewhere, peeks with one eye, meditates, sleeps with one eye open |
| `coral` | **Mochi** | Affectionate, playful, cat-like | Soft hops and pounces | Stretches like a cat, melts and purrs when petted, hisses if you overdo it, sleeps as a loaf |
| `indigo` | **Orbita** | Contemplative, dreamy | Drifts slowly through space | Its moon is drawn to your cursor, its ring spins like a top, stargazes |
| `mint` | **Drop** | Zen, fluid | Slides along like water | Flicks droplets that ripple, splashes and re-forms, sloshes when you rush past |
| `pearl` | **Eco** | Calm, attentive, musical | Drifts softly | Its voice is a single waveform: it listens, hums, chimes and tunes itself; poked, it turns to static, then feedback, then mutes itself |
| `blue` | **Bit** | Analytical, precise, glitchy | Patrols with little robot steps | Scans, thinks in glyphs (? ! %), glitches when poked, reboots, runs a screensaver while asleep |
| `orange` | **Spark** | Dramatic, anxious, insomniac | Paces back and forth | Almost has ideas, panics then finds its eureka, crackles with static, faints theatrically |
| `pink` | **Blossom** | Sweet, shy, romantic | Skips around happily | Turns away blushing, giggles when poked, pours out hearts when petted, hums tunes |
| `gray` | **Buro** | Overworked, grumpy, responsible | Trudges now and then | Checks its watch, drinks coffee, stamps paperwork, glares then fumes, sleeps at its desk |
| `gold` | **Sunny** | Optimistic, cheerful, needs attention | Bounces all over the place | Spinning rays, claps, star combos, sulks when ignored and sets like the sun |
| `teal` | **Rune** | Wise, theatrical, a bit vain | Walks pixel by pixel and teleports | A 16-bit hooded mage: casts spells from its AI crystal, reads its grimoire, levitates, levels up, shields itself when poked, dozes by a candle |
| `red` | **Kilo** | Brave, eager, clumsy | Marches on patrol | An 8-bit knight-bot: practises its sword, hunts bugs, drinks potions to refill its hearts, opens chests, takes hits and flickers, sits by a campfire |
| `fuchsia` | **Byte** | Mischievous, curious, greedy | Hops in pixel arcs | A pixel blob with real sprite frames: squishes, splits into copies, munches stray pixels, digs into the floor, tears like a bad signal, sleeps as a puddle |

Minimalist: Lima, Noir, Mochi, Orbita, Drop and Eco. Retro: Rune, Kilo and Byte. The rest are expressive. All sixteen run on the same engine: they look around, blink, get bored, fall asleep and react to the pointer, each in its own way.

## Getting started

```bash
npm install avatar-ai
```

Requires React 18 or newer, and a bundler that handles the `.css` imports that live next to each character (Vite, Next.js and Parcel do it out of the box; plain webpack needs its CSS loaders).

**Only the characters you use.** Import the core and each character from its own entry point; nothing else reaches your app:

```tsx
import { Avatar } from 'avatar-ai/core'
import { tealAvatar } from 'avatar-ai/avatars/teal'

export function AssistantHeader({ status }: { status: 'idle' | 'thinking' | 'streaming' }) {
  return <Avatar character={tealAvatar} size={40} working={status === 'thinking'} speaking={status === 'streaming'} />
}
```

**The whole cast.** The main entry brings every character, so you can pick one by its id:

```tsx
import { Avatar } from 'avatar-ai'

<Avatar character="cyan" size={40} />
```

| Entry | What it brings | Added to your bundle (gzip, measured) |
| --- | --- | --- |
| `avatar-ai/core` + `avatar-ai/avatars/<id>` | The engine and the characters you import | about 15 KB for the engine and one character |
| `avatar-ai` | The engine and all sixteen characters | about 61 KB |

Each character's entry is its id: `avatar-ai/avatars/teal` exports `tealAvatar` (the definition), `TealAvatar` (the drawing), `RUNE_PALETTE` and `runePersonality`.

**Or copy the code.** In the website's studio, *Use this character* downloads a ZIP with the engine and that character only, ready to paste into your project and change: its drawing, its colors or its personality.

With server rendering, if the build complains about a `.css` import inside the package, let the framework bundle it: `transpilePackages: ['avatar-ai']` in Next.js, `ssr.noExternal: ['avatar-ai']` in Vite.

### `<Avatar>` props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `character` | `AvatarId \| AvatarDefinition` | required | A definition such as `tealAvatar`, or one of your own. The main `avatar-ai` entry also takes an id from the table. |
| `size` | `number` | `48` | Size in pixels. The drawing is vector, so any size works. |
| `speed` | `number` | `1` | Playback speed (0.2–4). Scales every timing, including how soon it gets sleepy. |
| `energy` | `'calm' \| 'normal' \| 'lively'` | `'normal'` | How restless it is: how often it does things and how long it takes to get sleepy. |
| `working` | `boolean` | `false` | Your assistant is thinking. It concentrates, with its own working animation. |
| `speaking` | `boolean` | `false` | Your assistant is talking. It wakes up, talks and pauses its habits. |
| `roam` | `boolean \| number` | `false` | Room to walk: `true` gives a strip three times its size, a number is the strip width in pixels. Without it, the character only sways inside its own box, so it never breaks a layout. |
| `palette` | `Partial<Record<string, string>>` | — | Color overrides by palette key, for example `{ base: '#f472b6' }`. See each character's `palette`. |
| `autonomous` | `boolean` | `true` | Plays habits on its own and may fall asleep. Blinking and gaze keep working when off. |
| `allowSleep` | `boolean` | `true` | May fall asleep when ignored. |
| `interactive` | `boolean` | `true` | Reacts to hover, pokes, petting and gusts. |
| `trackPointer` | `boolean` | `true` | Eyes follow the browser pointer. |
| `reducedMotion` | `boolean` | user setting | Skips walking around. Follows `prefers-reduced-motion` unless set. |
| `onCursor` | `CursorSource` | — | A custom pointer feed (for example a global cursor sent over Electron IPC). |
| `onActivity` | `(event) => void` | — | Called every time the character starts doing something: `{ kind, id, label, at }`. |
| `label` | `string` | its name | Accessible name. |
| `className`, `style` | | | Applied to the root element. |

### Controlling it from your code

Every `<Avatar>` exposes a small imperative handle through `ref`:

```tsx
import { useRef } from 'react'
import { Avatar, type AvatarHandle } from 'avatar-ai'

export function Assistant() {
  const avatar = useRef<AvatarHandle>(null)

  // For example, when a task finishes or fails:
  const onDone = () => avatar.current?.react('celebrate')
  const onError = () => avatar.current?.react('alert')

  return <Avatar ref={avatar} character="green" size={64} />
}
```

| Method | What it does |
| --- | --- |
| `react(id)` | Plays a reaction: `blink`, `wink`, `look-left`, `look-center`, `look-right`, `look-down`, `greet`, `alert`, `think`, `celebrate`, `sleep`, `wake`, `signature`. |
| `play(habitId)` | Plays one of its habits, for example `play('chase')` for Lima. |
| `simulate(id)` | Fakes an interaction: `poke`, `pet`, `approach`, `dash`. |
| `getMood()` | Current mood: `{ vigilance, boredom, annoyance, excitement, doing }`. |

### Using the hook directly

For full control, run the brain yourself and render the component you want:

```tsx
import { GreenAvatar, greenAvatar, useAvatarBrain } from 'avatar-ai'

export function Lima() {
  const brain = useAvatarBrain(greenAvatar.personality, {
    speed: 0.8,
    onActivity: (event) => console.log(event.label)
  })
  return <GreenAvatar rootRef={brain.ref} face={brain.face} size={72} speed={0.8} />
}
```

`brain` also has `react`, `play`, `simulate`, `getMood` and the underlying `engine`.

## Connect it to your chat

With the [Vercel AI SDK](https://ai-sdk.dev), `useChat` already gives you both states:

```tsx
const { messages, sendMessage, status } = useChat()

<Avatar character="green" working={status === 'submitted'} speaking={status === 'streaming'} />
```

`submitted` lasts until the server sends the first piece of the answer, so the character thinks while the model works; `streaming` lasts while the answer comes in. If your route uses `streamText`, pass `sendReasoning: false` to `toUIMessageStreamResponse()`: otherwise the model's reasoning counts as the first piece, and the character starts talking while the model is still thinking. Any other chat works the same way: set `working` while you wait for the first token and `speaking` while tokens arrive.

[`examples/ai-chat`](https://github.com/Daniel-Andress/avatar_ai/tree/main/examples/ai-chat) is a complete Next.js chat with Claude built this way. Without credentials it runs in demo mode.

## How a character thinks

Each character is an **engine** (`AvatarEngine`, framework-agnostic) driven by a **personality** (a plain object), and drawn by a **component** that only paints the current `face`.

- **Mood.** Vigilance goes from awake to drowsy to asleep the longer it is ignored. Annoyance grows with every poke and cools down over time; when it maxes out, the character is *overwhelmed*. Excitement after being played with makes it livelier for a while.
- **Habits.** Things it does on its own, picked by weight, with cooldowns and conditions (only when awake, only when drowsy, only after a while asleep). One of them is its *signature move*.
- **Reactions.** How it responds to your app (`greet`, `celebrate`…), to the pointer (`hover`, `approach`, `poke`, `pet`, `dash`, `overwhelmed`) and to its own state changes (`drowse`, `fall-asleep`, `wake`, `startle`, `work-start`, `work-done`).
- **One thing at a time.** A new action interrupts a less important one and cancels all its pending timers, so the face never ends up in a mixed state.

### Writing your own personality

Habits and reactions are small functions that receive a context (`ctx`) and return how long they last, in milliseconds:

```ts
import type { Personality } from 'avatar-ai'

export const shyPersonality: Personality = {
  sleep: { drowsyAfterMs: 40_000, sleepAfterMs: 70_000 },
  locomotion: { gait: 'walk', pace: 0.7 },
  signature: 'hide',
  habits: {
    hide: {
      label: 'Hides',
      weight: 8,
      cooldownMs: [20_000, 50_000],
      run: (ctx) => {
        ctx.walkTo(ctx.cursorSide() * -1) // walk away from the cursor
        ctx.express('nervous')
        ctx.later(1200, () => ctx.express('happy'))
        return 2000
      }
    }
  },
  reactions: {
    poke: (ctx) => {
      ctx.move(ctx.input.combo && ctx.input.combo > 2 ? 'shake' : 'boing')
      ctx.express('surprised')
      return 900
    }
  }
}
```

The context can change the face (`express`, `move`, `activity`, `look`, `blink`, `wink`), schedule steps (`later`, `frame`), walk (`walkTo`, `wander`), read the pointer (`cursorGaze`, `cursorSide`), wake it up, make it sleepier (`tire`) or chain another habit (`play`). Every character's `src/avatars/*/personality.ts` is a complete example.

To use your personality with an existing look, build a definition: `{ ...greenAvatar, personality: shyPersonality }`, and pass it as `character`.

### Drawing a retro character

Retro characters are drawn with `PixelSprite`: a sprite is a list of rows in which each character is one pixel, mapped to a CSS class, so colors still come from the palette and stay customizable.

```tsx
import { PixelSprite, pixelText } from 'avatar-ai'

const HEART = ['.#.#.', '#####', '.###.', '..#..']

<PixelSprite rows={HEART} legend={{ '#': 'my-heart' }} x={-2.5} y={-2} />
<PixelSprite rows={pixelText('LV UP')} legend={{ '#': 'my-caption' }} x={-9} y={-14} />
```

Pixels are crisp at any size, and horizontal runs are merged into one path per color. `pixelEllipse(width, height, filled?)` builds round shapes and `pixelText` writes short captions in a 3×5 font. Give the root the class `ag-retro` and the shared motions (`boing`, `jump`, `shake`…) step in whole pixels instead of gliding. `src/avatars/teal_avatar`, `red_avatar` and `fuchsia_avatar` are complete examples.

### Translating the labels

The library's text (taglines, trait and habit labels, activity labels) is in English. Every activity event carries a stable `id` next to its `label`, so an app can show its own translations; the playground does exactly that in `playground/src/i18n/`.

## Development

```bash
npm install
npm run dev          # the website with hot reload
npm test             # engine, character, translation and download tests (Vitest)
npm run typecheck    # TypeScript
npm run build:lib    # the npm package, into dist/
npm run build:site   # the website, into site/ (what GitHub Pages serves)
npm run build:demo   # the website in a single offline file, demo/index.html (without downloads)
npm run media        # re-records docs/media/hero.gif and playground/public/social.png (needs Chrome or Edge, and ffmpeg)
```

```
src/
  core/        engine, personality types and defaults (no React)
  react/       the definition-only <Avatar>, useAvatarBrain, AvatarShell, pixel helpers and shared CSS
  avatars/     one folder per character: personality.ts, render/, index.ts
  core.ts      the avatar-ai/core entry
  index.ts     the avatar-ai entry (core + the whole cast + <Avatar> by id)
  registry.ts  the cast
playground/    the website (Vite): home, studio, gallery, chat; text in src/i18n/, downloads in src/download/
               scene.html: the scenes behind the README animation and the link preview (not in the build)
scripts/       build-lib.mjs (the package build) and media.mjs (the README animation and link preview)
examples/      usage snippets, and ai-chat/: a Next.js chat with Claude (its own package.json)
docs/          the Spanish guide and the README media
tests/         Vitest suites
```

## Publishing

1. **The website.** Every push to `main` runs the tests and publishes the site on GitHub Pages (`.github/workflows/pages.yml`; in the repository, *Settings → Pages → Source: GitHub Actions*).
2. **Links.** `playground/src/site.ts` holds the repository and website URLs. A fork changes them there; while one is empty, the links to it stay hidden.
3. **The package.** `npm login`, then `npm publish --tag latest` (npm asks for a tag while the version is a beta; `latest` is what `npm install avatar-ai` installs). `prepublishOnly` runs the tests and builds `dist/` first; `npm pack --dry-run` shows exactly what goes out.

## License

In two parts (details in [LICENSE](https://github.com/Daniel-Andress/avatar_ai/blob/main/LICENSE)):

- **The engine** (`src/core`, `src/react` and the rest of the code) is **MIT**.
- **The characters** (`src/avatars`) are **free to use in any project, personal or commercial**, and you can change them as you like. What you cannot do is sell or redistribute the characters themselves, alone or as a pack, kit or avatar library.

For a commercial license, see the next section.

## A character for your brand

Want a mascot of your own? I design new characters in your colors and style, with a personality to match: habits, a signature move and reactions in the tone of your brand. They are delivered on this same engine, with a commercial license. **[Request yours](https://github.com/Daniel-Andress/avatar_ai/issues/new?template=custom-character.yml)**. The same form covers commercial licenses for kits, templates and products.

## Contributing

Bugs and ideas: [open an issue](https://github.com/Daniel-Andress/avatar_ai/issues/new/choose).

Pull requests are welcome too. By sending one you accept section 3 of the [LICENSE](https://github.com/Daniel-Andress/avatar_ai/blob/main/LICENSE).
