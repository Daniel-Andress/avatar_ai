import type { AvatarDefinition } from '../../../src'
import licenseText from '../../../LICENSE?raw'
import { exportNames } from '../catalog'
import type { Lang } from '../i18n'
import { createZip, type ZipEntry } from './zip'

/**
 * Everything a character needs to live in someone else's project: the engine, the React pieces and
 * its own folder, nothing from the other characters. This module carries the library's sources, so
 * the website only loads it when someone downloads a character.
 */
const SOURCES = import.meta.glob<string>('../../../src/**/*.{ts,tsx,css}', { query: '?raw', import: 'default', eager: true })

const FOLDER = 'avatar-ai'
const PREFIX = '../../../src/'

/** The engine and React pieces every character uses (all of src/ except the cast and the full entry). */
function isShared(path: string) {
  return path.startsWith('core/') || path.startsWith('react/') || path === 'core.ts' || path === 'global.d.ts'
}

export function characterFiles(avatar: AvatarDefinition, lang: Lang): ZipEntry[] {
  const own = `avatars/${avatar.id}_avatar/`
  const files: ZipEntry[] = []
  for (const [key, text] of Object.entries(SOURCES)) {
    const path = key.slice(PREFIX.length)
    if (isShared(path) || path.startsWith(own)) files.push({ path: `${FOLDER}/${path}`, text })
  }
  files.sort((a, b) => a.path.localeCompare(b.path))
  files.push(
    { path: `${FOLDER}/index.ts`, text: indexFile(avatar) },
    { path: `${FOLDER}/README.md`, text: readme(avatar, lang) },
    { path: `${FOLDER}/LICENSE`, text: licenseText }
  )
  return files
}

export function characterZip(avatar: AvatarDefinition, lang: Lang): Uint8Array<ArrayBuffer> {
  return createZip(characterFiles(avatar, lang))
}

function indexFile(avatar: AvatarDefinition) {
  return `// Avatar AI with ${avatar.name} (${avatar.id}) only: the engine, the React pieces and this character.
export * from './core'
export * from './avatars/${avatar.id}_avatar'
`
}

function readme(avatar: AvatarDefinition, lang: Lang) {
  const { definition } = exportNames(avatar.id)
  const usage = `import { Avatar, ${definition} } from './${FOLDER}'

<Avatar character={${definition}} size={48} working={isThinking} speaking={isStreaming} />`
  if (lang === 'es') {
    return `# ${avatar.name} — Avatar AI

${avatar.name} con el motor de Avatar AI, listo para pegar en tu proyecto.

## Cómo usarlo

1. Copia la carpeta \`${FOLDER}\` dentro de tu proyecto (por ejemplo en \`src/${FOLDER}\`).
2. Úsalo:

\`\`\`tsx
${usage}
\`\`\`

\`working\` va en \`true\` mientras tu IA genera y \`speaking\` mientras se escribe la respuesta. El tamaño,
la velocidad, la energía, los colores (\`palette\`) y el espacio para pasear (\`roam\`) se cambian con props.

Necesitas React 18 o más nuevo y un empaquetador que importe archivos \`.css\` (Vite, Next.js y Parcel
lo hacen sin configurar nada; webpack solo necesita sus loaders de CSS). Si usas TypeScript, deja la carpeta
dentro de lo que incluye tu \`tsconfig.json\`: \`global.d.ts\` le dice cómo tratar los \`.css\`.

## Qué trae

- \`core/\`: el motor (estado de ánimo, hábitos, sueño, reacciones al cursor). No depende de React.
- \`react/\`: el componente \`<Avatar>\`, el hook \`useAvatarBrain\` y los estilos compartidos.
- \`avatars/${avatar.id}_avatar/\`: ${avatar.name}. Su personalidad está en \`personality.ts\` y su dibujo en \`render/\`:
  cámbialos a tu gusto.

## Licencia

El motor es MIT. ${avatar.name} puedes usarlo gratis en cualquier proyecto, también comercial, y cambiarlo a tu gusto;
lo que no se puede es venderlo ni redistribuirlo por separado. El detalle está en \`LICENSE\`.
`
  }
  return `# ${avatar.name} — Avatar AI

${avatar.name} with the Avatar AI engine, ready to drop into your project.

## How to use it

1. Copy the \`${FOLDER}\` folder into your project (for example to \`src/${FOLDER}\`).
2. Use it:

\`\`\`tsx
${usage}
\`\`\`

Set \`working\` while your AI is generating and \`speaking\` while the answer streams. Size, speed, energy,
colors (\`palette\`) and room to roam (\`roam\`) are props.

You need React 18 or newer and a bundler that imports \`.css\` files (Vite, Next.js and Parcel do it out
of the box; webpack only needs its CSS loaders). With TypeScript, keep the folder inside what your
\`tsconfig.json\` includes: \`global.d.ts\` tells it how to treat the \`.css\` imports.

## What is inside

- \`core/\`: the engine (moods, habits, sleep, pointer reactions). It does not depend on React.
- \`react/\`: the \`<Avatar>\` component, the \`useAvatarBrain\` hook and the shared styles.
- \`avatars/${avatar.id}_avatar/\`: ${avatar.name}. Its personality is in \`personality.ts\` and its drawing in \`render/\`:
  change them as you like.

## License

The engine is MIT. ${avatar.name} is free to use in any project, commercial ones included, and to change as you like;
what you cannot do is sell or redistribute it on its own. The details are in \`LICENSE\`.
`
}
