/** Interface text of the playground. Spanish is the default; English is one click away. */
export type Lang = 'es' | 'en'

const en = {
  nav: { home: 'Home', playground: 'Playground', gallery: 'Gallery', chat: 'In context', guide: 'Guide', views: 'Views', repo: 'GitHub repository' },
  theme: { toLight: 'Switch to light theme', toDark: 'Switch to dark theme', light: 'Light theme', dark: 'Dark theme' },
  language: { switchTo: 'Cambiar a español', short: 'ES' },
  styles: { minimalist: 'Minimalist', expressive: 'Expressive', retro: 'Retro' },
  energy: { calm: 'Calm', normal: 'Normal', lively: 'Lively' },
  kinds: { habit: 'Habit', reaction: 'Reaction', interaction: 'Touch', state: 'State', mode: 'Mode' },
  vigilance: { awake: 'Awake', drowsy: 'Drowsy', asleep: 'Asleep' },
  meters: { boredom: 'Boredom', annoyance: 'Annoyance', excitement: 'Excitement' },
  signature: 'Signature move',
  idle: 'Idle',
  playground: {
    stage: (name: string) => `${name} stage`,
    hints: [
      ['Click', 'poke'],
      ['Stroke', 'pet'],
      ['Swipe fast', 'gust'],
      ['Leave it', 'it gets bored and falls asleep']
    ] as [key: string, what: string][],
    pointerOff: 'Pointer interactions are off.',
    personality: 'Personality',
    moves: 'Moves',
    style: 'Style',
    tabs: { component: 'Component', ref: 'Ref API', hook: 'Hook' },
    settings: 'Settings',
    appearance: 'Appearance',
    reset: 'Reset',
    size: 'Size',
    speed: 'Speed',
    energy: 'Energy',
    roam: 'Roam',
    roamHint: 'Room to walk across the stage',
    palette: 'Palette',
    restore: 'Restore',
    host: 'Host state',
    working: 'Working',
    workingHint: 'Your AI is generating',
    speaking: 'Speaking',
    speakingHint: 'The answer is streaming',
    behavior: 'Behavior',
    autonomous: 'Autonomous',
    autonomousHint: 'Plays habits on its own',
    allowSleep: 'Allow sleep',
    allowSleepHint: 'Dozes off when ignored',
    interactive: 'Interactive',
    interactiveHint: 'Reacts to the pointer',
    habits: 'Habits',
    everyday: 'Everyday habits',
    reactions: 'Reactions',
    simulate: 'Simulate',
    activity: 'Activity',
    clear: 'Clear',
    empty: 'Nothing yet. Wait a moment or play with it.',
    characters: 'Characters',
    search: 'Search characters'
  },
  gallery: {
    title: 'Gallery',
    subtitle: (count: number) => `${count} characters, all running at once. Hover, click or stroke any of them.`,
    open: 'Open in playground'
  },
  chat: {
    title: 'In context',
    subtitle: 'A mock assistant. The character thinks while the reply is generated and talks while it streams.',
    character: 'Character',
    chat: 'Chat',
    thinking: 'Thinking…',
    typing: 'Typing…',
    online: 'Online',
    greeting: 'Hi! Ask me something and watch me think, then answer.',
    message: (name: string) => `Message ${name}`,
    send: 'Send',
    wiredTitle: 'How it is wired',
    wiredText: 'Your app already knows when the model is thinking and when it is streaming. Pass those two flags; the character does the rest.',
    guideLink: 'How to connect it, step by step',
    steps: [
      ['Thinking', 'working', 'it concentrates, with its own working animation.'],
      ['Streaming', 'speaking', 'it talks and skips its habits.'],
      ['Idle', null, 'it goes back to its own life, and falls asleep if ignored.']
    ] as [state: string, prop: string | null, what: string][],
    prompts: [
      {
        question: 'What can you do?',
        answer:
          'I keep your assistant company on screen. I react while your AI thinks, I talk while the answer streams in, and in between I live my own little life: each character has its habits, moods and reactions.'
      },
      {
        question: 'How do I add you to my app?',
        answer:
          'Render <Avatar character="cyan" /> and flip two booleans: working while the model is generating, speaking while the text streams. Size, speed, energy, colors and room to roam are all props.'
      },
      {
        question: 'Why do you look sleepy?',
        answer: 'Nobody talked to me for a while! Ignored characters get drowsy and fall asleep. Bring the cursor close or send a message and I wake up again.'
      },
      {
        question: 'Can I change your colors?',
        answer:
          'Yes. Pass a palette with the keys you want to override, for example palette={{ base: "#f472b6" }}. Everything else, including my personality, stays the same.'
      }
    ]
  },
  home: {
    eyebrow: 'Free library for React',
    title: 'Characters with a life of their own for your AI assistant',
    lead: (count: number) =>
      `${count} SVG characters with their own personality: they get bored, fall asleep, react to the cursor and know when your AI is thinking or talking. One line of code, and everything can be customized.`,
    ctaStudio: 'Open the studio',
    ctaGallery: 'See the gallery',
    ctaRepo: 'View on GitHub',
    stageHint: 'Hover, click or stroke them',
    familiesTitle: 'Three families',
    familiesLead: 'Pick a style. Each character has its own way of moving, its own habits and its own reactions.',
    families: {
      minimalist: 'Soft, quiet shapes that fit any interface.',
      expressive: 'Cartoon faces with props and plenty of attitude.',
      retro: 'Real pixel art, animated pixel by pixel like 8 and 16-bit games.'
    },
    count: (count: number) => `${count} characters`,
    featuresTitle: 'More than an animation',
    features: [
      ['Its own personality', 'Habits, a signature move and reactions that match its character. Lima chases mosquitoes, Buro drinks coffee, Kilo hunts bugs.'],
      ['Moods that change', 'Ignored, it gets bored and falls asleep. Poke it too much and it loses its temper. Play with it and it livens up.'],
      ['It notices you', 'It follows the cursor with its eyes and reacts to clicks, strokes and fast swipes.'],
      ['It knows what your AI is doing', 'Tell it when the model is thinking and when it is answering: it concentrates and talks with its own animations.'],
      ['Yours to customize', 'Size, speed, energy, colors, room to walk and every behavior. Or write a personality of your own.'],
      ['Light and accessible', 'Pure SVG and CSS, nothing but React. It pauses off screen and respects reduced motion.']
    ] as [title: string, text: string][],
    howTitle: 'In your app in three steps',
    steps: [
      ['Install it', 'One package for every character.'],
      ['Pick a character', 'Only what you import goes into your app.'],
      ['Connect it to your AI', 'Two flags: thinking and answering. It does the rest.']
    ] as [title: string, text: string][],
    waysTitle: 'Take one, or all of them',
    ways: [
      ['With npm', 'Install the library and import only the characters you use: the rest never reach your app.'],
      ['Copy the code', 'Download one character with the engine as a ZIP and change whatever you like: its drawing, its colors or its personality.'],
      ['The whole cast', 'Import from avatar-ai and pick any character by its id, such as character="teal".']
    ] as [title: string, text: string][],
    waysCta: 'Choose a character',
    guideCta: 'Read the step-by-step guide',
    brandEyebrow: 'For companies',
    brandTitle: 'A character made for your brand',
    brandLead:
      'Your own mascot, with a personality of its own: drawn in your colors and style, it greets your users, thinks while your AI answers and reacts the way your brand would.',
    brandPoints: [
      ['Designed for you', 'A new character born from your brand: its colors, its shapes and its attitude.'],
      ['A personality of its own', 'Habits, a signature move and reactions in the tone of your brand.'],
      ['Ready to use', 'Delivered for your app or website, on the same engine and with a commercial license.']
    ] as [title: string, text: string][],
    brandCta: 'Request your character',
    brandEmail: 'Send an e-mail',
    brandPublic: 'The request form lives on GitHub and is public: share only what you are comfortable sharing.',
    brandLicense: 'Want to include the characters in a kit, a template or a product you sell? Ask for a commercial license through the same form.',
    brandCaption: 'The same character in three brands’ colors. Yours can be brand new.',
    footerBrand: 'For companies',
    footer: 'Avatar AI · Free for personal and commercial projects',
    footerMade: 'Made with React and SVG'
  },
  guide: {
    title: 'Guide',
    lead: 'From zero to a character in your chat, step by step. Every block of code copies with one click.',
    summary: 'In short',
    summaryNote: 'npm install avatar-ai',
    toc: 'On this page',
    sections: {
      install: 'Install it',
      choose: 'Pick a character',
      connect: 'Connect it to your chat',
      customize: 'Make it yours',
      react: 'React to your app',
      frameworks: 'Frameworks',
      problems: 'Common problems'
    },
    install: {
      text: 'One package brings the engine and all sixteen characters. Use the package manager you already have.',
      requires: 'It needs React 18 or newer and a bundler that handles .css imports: Vite, Next.js and Parcel do it out of the box. TypeScript types are included.'
    },
    choose: {
      text: 'Import the core and only the characters you use: each one has its own entry point, so the others never reach your app. Or import the whole cast and pick characters by their id.',
      pick: 'Character',
      lean: 'Only this character',
      leanSize: 'About 15 KB gzipped with the engine.',
      all: 'The whole cast',
      allSize: 'About 61 KB gzipped, all sixteen.',
      studio: 'Try it in the studio'
    },
    connect: {
      text: 'Your app already knows two moments: while it waits for the model, and while the answer arrives. Pass them as two props. When both are off, the character goes back to its own life.',
      states: [
        ['waiting', 'Waiting for the answer', 'working', 'it concentrates, with its own working animation.'],
        ['streaming', 'The answer is arriving', 'speaking', 'it wakes up, talks and pauses its habits.'],
        ['idle', 'Nothing going on', null, 'its habits, its moods and, if you ignore it, a nap.']
      ] as [id: 'waiting' | 'streaming' | 'idle', label: string, prop: string | null, what: string][],
      demo: 'Try the three moments',
      moments: { waiting: 'Thinking', streaming: 'Answering', idle: 'Idle' },
      aiSdk: 'Vercel AI SDK',
      own: 'Your own streaming',
      noStream: 'Without streaming',
      reasoning: 'With streamText, pass sendReasoning: false to toUIMessageStreamResponse(). Otherwise the model’s reasoning counts as the first piece of the answer, and the character starts talking while the model is still thinking.',
      example: 'A complete example: a Next.js chat with Claude that also runs in demo mode, without an API key.',
      exampleLink: 'See it on GitHub',
      notes: {
        waiting: 'waiting for the model',
        firstPiece: 'the first piece has arrived',
        done: 'finished, or it failed',
        showing: 'a moment of talking while the answer appears',
        rest: 'your messages and the input box',
        status: "status: 'submitted' while it waits, 'streaming' while the answer arrives"
      }
    },
    customize: {
      text: 'Everything is a prop. The studio shows every setting live and writes the code for you.',
      props: [
        ['size', 'Size in pixels. It is vector, so any size works.'],
        ['speed', 'Playback speed, from 0.2 to 4.'],
        ['energy', '"calm", "normal" or "lively": how restless it is.'],
        ['palette', 'Colors by key. Each character lists its keys in its palette.'],
        ['roam', 'Room to walk. Off by default, so it never breaks a layout.'],
        ['autonomous', 'Its own habits. Blinking and gaze keep working when off.'],
        ['allowSleep', 'Whether it may fall asleep when ignored.'],
        ['interactive', 'Reactions to hover, pokes, petting and gusts.'],
        ['trackPointer', 'Eyes that follow the pointer.'],
        ['label', 'Accessible name. Its own name by default.']
      ] as [prop: string, what: string][],
      personalityTitle: 'Change how it behaves',
      personalityText: 'A personality is a plain object. Start from the character’s own and change what you need: here, Lima gets sleepy sooner.',
      personalityNote: 'sleepier: drowsy after 20 s, asleep after 40 s',
      readme: 'How to write a personality from scratch',
      studio: 'Open the studio'
    },
    react: {
      text: 'Through a ref, your code can make it react at the right moment: when an answer is ready, when something fails, when the chat opens.',
      list: 'Reactions: blink, wink, look-left, look-center, look-right, look-down, greet, alert, think, celebrate, sleep, wake and signature (its signature move).',
      notes: {
        ready: 'the answer is ready',
        failed: 'something failed',
        opened: 'the chat opened',
        log: 'everything it does, for your logs or analytics'
      }
    },
    frameworks: {
      next: 'In the App Router, use it inside a client component, and let Next bundle the package’s CSS.',
      vite: 'It works as it is. Only with server rendering, let Vite bundle the package.',
      other: 'Parcel works as it is. With plain webpack, add CSS loaders. There is no build for a script tag yet.',
      notes: { client: 'it uses hooks, so it runs on the client', ssrOnly: 'only if you use server rendering' }
    },
    problems: [
      ['It shows up without styles, or the build fails on a .css file', 'Your bundler is not handling the CSS inside the package. Next.js: transpilePackages: [\'avatar-ai\']. Vite with server rendering: ssr.noExternal: [\'avatar-ai\']. Webpack: add css-loader and style-loader.'],
      ['It falls asleep in my chat', 'That is part of its personality. It wakes up with working or speaking, or when the pointer comes close. To keep it awake, pass allowSleep={false}.'],
      ['It moves too much for my interface', 'Use energy="calm" or a lower speed. autonomous={false} stops its habits and keeps blinking and gaze. Without roam it never leaves its box.'],
      ['I want many of them on one page', 'Go ahead: they share one pointer listener, and each one pauses while it is off screen or the tab is in the background.'],
      ['Accessibility', 'Each character is role="img" with a label (the label prop). It follows prefers-reduced-motion, or you can set reducedMotion yourself.'],
      ['Can I use it without React?', 'Not yet. The engine (AvatarEngine) has no React in it, so other versions are possible: if you need Vue, Svelte or plain JavaScript, ask for it in an issue.']
    ] as [question: string, answer: string][],
    nextTitle: 'What next',
    nextStudio: 'Try every setting in the studio',
    nextIssue: 'Something not working? Open an issue',
    nextBrand: 'A character for your brand'
  },
  use: {
    title: (name: string) => `Use ${name}`,
    npmTitle: 'With npm',
    npmText: (name: string) => `Install the library and bring only ${name}: your app does not carry the others.`,
    zipTitle: 'Copy the code',
    zipText: (name: string) => `Download ${name} with the engine, ready to paste into your project and change as you like.`,
    download: (name: string) => `Download ${name} (.zip)`,
    preparing: 'Preparing…',
    failed: 'The download could not be prepared. Try again.',
    offline: 'This offline version has no downloads.',
    offlineLink: 'Download it from the website'
  },
  code: { copy: 'Copy', copied: 'Copied' },
  snippets: {
    thinking: 'isThinking: true while your AI is generating',
    streaming: 'isStreaming: true while the answer is being written',
    anywhere: 'Call these from anywhere: when a task finishes, on an error...',
    allCast: (id: string) => `With the whole cast: import { Avatar } from 'avatar-ai' and pass character="${id}"`
  }
}

export type Strings = typeof en

const es: Strings = {
  nav: { home: 'Inicio', playground: 'Estudio', gallery: 'Galería', chat: 'En contexto', guide: 'Guía', views: 'Vistas', repo: 'Repositorio en GitHub' },
  theme: { toLight: 'Cambiar a tema claro', toDark: 'Cambiar a tema oscuro', light: 'Tema claro', dark: 'Tema oscuro' },
  language: { switchTo: 'Switch to English', short: 'EN' },
  styles: { minimalist: 'Minimalistas', expressive: 'Expresivos', retro: 'Retro' },
  energy: { calm: 'Tranquilo', normal: 'Normal', lively: 'Inquieto' },
  kinds: { habit: 'Hábito', reaction: 'Reacción', interaction: 'Toque', state: 'Estado', mode: 'Modo' },
  vigilance: { awake: 'Despierto', drowsy: 'Con sueño', asleep: 'Dormido' },
  meters: { boredom: 'Aburrimiento', annoyance: 'Fastidio', excitement: 'Emoción' },
  signature: 'Movimiento estrella',
  idle: 'En reposo',
  playground: {
    stage: (name: string) => `Escenario de ${name}`,
    hints: [
      ['Clic', 'tocar'],
      ['Pasa el cursor', 'acariciar'],
      ['Pasa rápido', 'ráfaga'],
      ['Déjalo solo', 'se aburre y se duerme']
    ],
    pointerOff: 'Las interacciones con el puntero están apagadas.',
    personality: 'Personalidad',
    moves: 'Se mueve',
    style: 'Estilo',
    tabs: { component: 'Componente', ref: 'API con ref', hook: 'Hook' },
    settings: 'Ajustes',
    appearance: 'Apariencia',
    reset: 'Restablecer',
    size: 'Tamaño',
    speed: 'Velocidad',
    energy: 'Energía',
    roam: 'Pasear',
    roamHint: 'Espacio para recorrer el escenario',
    palette: 'Paleta',
    restore: 'Restaurar',
    host: 'Estado de tu app',
    working: 'Trabajando',
    workingHint: 'Tu IA está generando',
    speaking: 'Hablando',
    speakingHint: 'La respuesta se está escribiendo',
    behavior: 'Comportamiento',
    autonomous: 'Autónomo',
    autonomousHint: 'Hace sus hábitos por su cuenta',
    allowSleep: 'Puede dormir',
    allowSleepHint: 'Se duerme si lo ignoras',
    interactive: 'Interactivo',
    interactiveHint: 'Reacciona al puntero',
    habits: 'Hábitos',
    everyday: 'Hábitos de todos los días',
    reactions: 'Reacciones',
    simulate: 'Simular',
    activity: 'Actividad',
    clear: 'Limpiar',
    empty: 'Nada todavía. Espera un momento o juega con él.',
    characters: 'Personajes',
    search: 'Buscar personajes'
  },
  gallery: {
    title: 'Galería',
    subtitle: (count: number) => `${count} personajes, todos en vivo a la vez. Pasa el cursor, haz clic o acaricia a cualquiera.`,
    open: 'Abrir en el estudio'
  },
  chat: {
    title: 'En contexto',
    subtitle: 'Un asistente de prueba. El personaje piensa mientras se genera la respuesta y habla mientras se escribe.',
    character: 'Personaje',
    chat: 'Chat',
    thinking: 'Pensando…',
    typing: 'Escribiendo…',
    online: 'En línea',
    greeting: '¡Hola! Pregúntame algo y mírame pensar y luego responder.',
    message: (name: string) => `Escríbele a ${name}`,
    send: 'Enviar',
    wiredTitle: 'Cómo se conecta',
    wiredText: 'Tu app ya sabe cuándo el modelo está pensando y cuándo está escribiendo. Pasa esas dos banderas; el personaje hace el resto.',
    guideLink: 'Cómo conectarlo, paso a paso',
    steps: [
      ['Pensando', 'working', 'se concentra, con su propia animación de trabajo.'],
      ['Escribiendo', 'speaking', 'habla y deja de lado sus hábitos.'],
      ['En reposo', null, 'vuelve a su propia vida y se duerme si lo ignoras.']
    ],
    prompts: [
      {
        question: '¿Qué sabes hacer?',
        answer:
          'Le hago compañía a tu asistente en la pantalla. Reacciono mientras tu IA piensa, hablo mientras llega la respuesta y, entre tanto, vivo mi propia vida: cada personaje tiene sus hábitos, estados de ánimo y reacciones.'
      },
      {
        question: '¿Cómo te agrego a mi app?',
        answer:
          'Renderiza <Avatar character="cyan" /> y cambia dos booleanos: working mientras el modelo genera y speaking mientras se escribe el texto. Tamaño, velocidad, energía, colores y espacio para pasear son props.'
      },
      {
        question: '¿Por qué tienes sueño?',
        answer: '¡Nadie me habló en un rato! Los personajes que ignoras se adormecen y se duermen. Acerca el cursor o envía un mensaje y me despierto.'
      },
      {
        question: '¿Puedo cambiar tus colores?',
        answer:
          'Sí. Pasa una paleta con las claves que quieras cambiar, por ejemplo palette={{ base: "#f472b6" }}. Todo lo demás, incluida mi personalidad, sigue igual.'
      }
    ]
  },
  home: {
    eyebrow: 'Librería gratuita para React',
    title: 'Personajes con vida propia para tu asistente de IA',
    lead: (count: number) =>
      `${count} personajes SVG con su propia personalidad: se aburren, se duermen, reaccionan al cursor y saben cuándo tu IA piensa o habla. Una línea de código, y todo se puede personalizar.`,
    ctaStudio: 'Abrir el estudio',
    ctaGallery: 'Ver la galería',
    ctaRepo: 'Ver en GitHub',
    stageHint: 'Pasa el cursor, haz clic o acarícialos',
    familiesTitle: 'Tres familias',
    familiesLead: 'Elige un estilo. Cada personaje tiene su forma de moverse, sus hábitos y sus reacciones.',
    families: {
      minimalist: 'Formas suaves y tranquilas que encajan en cualquier interfaz.',
      expressive: 'Caras de caricatura con accesorios y mucha actitud.',
      retro: 'Pixel art de verdad, animado píxel a píxel como en los juegos de 8 y 16 bits.'
    },
    count: (count: number) => `${count} personajes`,
    featuresTitle: 'Más que una animación',
    features: [
      ['Personalidad propia', 'Hábitos, un movimiento estrella y reacciones acordes a su carácter. Lima persigue mosquitos, Buro toma café, Kilo caza bichos.'],
      ['Un ánimo que cambia', 'Si lo ignoras, se aburre y se duerme. Si lo tocas demasiado, pierde la paciencia. Si juegas con él, se anima.'],
      ['Te nota', 'Sigue el cursor con la mirada y reacciona a clics, caricias y pasadas rápidas.'],
      ['Sabe lo que hace tu IA', 'Avísale cuándo el modelo piensa y cuándo responde: se concentra y habla con sus propias animaciones.'],
      ['Todo personalizable', 'Tamaño, velocidad, energía, colores, espacio para pasear y cada comportamiento. O escribe una personalidad propia.'],
      ['Liviano y accesible', 'Solo SVG y CSS, sin más dependencias que React. Se pausa fuera de pantalla y respeta el movimiento reducido.']
    ],
    howTitle: 'En tu app en tres pasos',
    steps: [
      ['Instálalo', 'Un solo paquete para todos los personajes.'],
      ['Elige un personaje', 'A tu app solo llega lo que importas.'],
      ['Conéctalo a tu IA', 'Dos banderas: pensando y respondiendo. Él hace el resto.']
    ],
    waysTitle: 'Llévate uno, o todos',
    ways: [
      ['Con npm', 'Instala la librería e importa solo los personajes que uses: los demás nunca llegan a tu app.'],
      ['Copiar el código', 'Descarga un personaje con el motor en un ZIP y cambia lo que quieras: su dibujo, sus colores o su personalidad.'],
      ['Todo el elenco', 'Importa desde avatar-ai y elige cualquier personaje por su id, como character="teal".']
    ],
    waysCta: 'Elegir un personaje',
    guideCta: 'Leer la guía paso a paso',
    brandEyebrow: 'Para empresas',
    brandTitle: 'Un personaje hecho para tu marca',
    brandLead:
      'Tu propia mascota, con personalidad propia: dibujada con tus colores y tu estilo, saluda a tus usuarios, piensa mientras tu IA responde y reacciona como lo haría tu marca.',
    brandPoints: [
      ['Diseñado para ti', 'Un personaje nuevo que nace de tu marca: sus colores, sus formas y su actitud.'],
      ['Con personalidad propia', 'Hábitos, un movimiento estrella y reacciones con el tono de tu marca.'],
      ['Listo para usar', 'Se entrega para tu app o tu sitio web, con el mismo motor y licencia comercial.']
    ],
    brandCta: 'Pedir mi personaje',
    brandEmail: 'Escribir un correo',
    brandPublic: 'El formulario de solicitud está en GitHub y es público: comparte solo lo que quieras compartir.',
    brandLicense: '¿Quieres incluir los personajes en un kit, una plantilla o un producto que vendes? Pide una licencia comercial con el mismo formulario.',
    brandCaption: 'El mismo personaje con los colores de tres marcas. El tuyo puede ser completamente nuevo.',
    footerBrand: 'Para empresas',
    footer: 'Avatar AI · Gratis para proyectos personales y comerciales',
    footerMade: 'Hecho con React y SVG'
  },
  guide: {
    title: 'Guía',
    lead: 'De cero a un personaje en tu chat, paso a paso. Cada bloque de código se copia con un clic.',
    summary: 'En resumen',
    summaryNote: 'npm install avatar-ai',
    toc: 'En esta página',
    sections: {
      install: 'Instálalo',
      choose: 'Elige un personaje',
      connect: 'Conéctalo a tu chat',
      customize: 'Hazlo tuyo',
      react: 'Que reaccione a tu app',
      frameworks: 'Frameworks',
      problems: 'Problemas frecuentes'
    },
    install: {
      text: 'Un solo paquete trae el motor y los dieciséis personajes. Usa el gestor de paquetes que ya tienes.',
      requires: 'Necesita React 18 o más reciente y un empaquetador que maneje los imports de .css: Vite, Next.js y Parcel lo hacen sin configurar nada. Trae los tipos de TypeScript.'
    },
    choose: {
      text: 'Importa el núcleo y solo los personajes que uses: cada uno tiene su propia entrada, así los demás nunca llegan a tu app. O importa todo el elenco y elige personajes por su id.',
      pick: 'Personaje',
      lean: 'Solo este personaje',
      leanSize: 'Unos 15 KB comprimidos, con el motor.',
      all: 'Todo el elenco',
      allSize: 'Unos 61 KB comprimidos, los dieciséis.',
      studio: 'Probarlo en el estudio'
    },
    connect: {
      text: 'Tu app ya conoce dos momentos: mientras espera al modelo y mientras llega la respuesta. Pásalos como dos props. Cuando los dos están apagados, el personaje vuelve a su propia vida.',
      states: [
        ['waiting', 'Esperando la respuesta', 'working', 'se concentra, con su propia animación de trabajo.'],
        ['streaming', 'Llega la respuesta', 'speaking', 'se despierta, habla y deja de lado sus hábitos.'],
        ['idle', 'No pasa nada', null, 'sus hábitos, sus estados de ánimo y, si lo ignoras, una siesta.']
      ],
      demo: 'Prueba los tres momentos',
      moments: { waiting: 'Pensando', streaming: 'Respondiendo', idle: 'En reposo' },
      aiSdk: 'AI SDK de Vercel',
      own: 'Tu propio streaming',
      noStream: 'Sin streaming',
      reasoning: 'Con streamText, pasa sendReasoning: false a toUIMessageStreamResponse(). Si no, el razonamiento del modelo cuenta como el primer trozo de la respuesta y el personaje empieza a hablar mientras el modelo todavía piensa.',
      example: 'Un ejemplo completo: un chat con Claude en Next.js que también funciona en modo demo, sin clave de API.',
      exampleLink: 'Verlo en GitHub',
      notes: {
        waiting: 'esperando al modelo',
        firstPiece: 'llegó el primer trozo',
        done: 'terminó, o falló',
        showing: 'un momento hablando mientras aparece la respuesta',
        rest: 'tus mensajes y la caja de texto',
        status: "status: 'submitted' mientras espera, 'streaming' mientras llega la respuesta"
      }
    },
    customize: {
      text: 'Todo es una prop. El estudio muestra cada ajuste en vivo y te escribe el código.',
      props: [
        ['size', 'Tamaño en píxeles. Es vectorial, así que cualquier tamaño sirve.'],
        ['speed', 'Velocidad, de 0.2 a 4.'],
        ['energy', '"calm", "normal" o "lively": qué tan inquieto es.'],
        ['palette', 'Colores por clave. Cada personaje publica sus claves en su palette.'],
        ['roam', 'Espacio para pasear. Apagado por defecto, así nunca descuadra el diseño.'],
        ['autonomous', 'Sus propios hábitos. Parpadear y mirar siguen funcionando si lo apagas.'],
        ['allowSleep', 'Si puede dormirse cuando lo ignoras.'],
        ['interactive', 'Reacciones al pasar el cursor, a los toques, las caricias y las ráfagas.'],
        ['trackPointer', 'Ojos que siguen el puntero.'],
        ['label', 'Nombre accesible. Por defecto, su propio nombre.']
      ],
      personalityTitle: 'Cambia cómo se comporta',
      personalityText: 'Una personalidad es un objeto simple. Parte de la del personaje y cambia lo que necesites: aquí, Lima se adormece antes.',
      personalityNote: 'más dormilón: con sueño a los 20 s, dormido a los 40 s',
      readme: 'Cómo escribir una personalidad desde cero',
      studio: 'Abrir el estudio'
    },
    react: {
      text: 'Con una ref, tu código puede hacerlo reaccionar en el momento justo: cuando una respuesta está lista, cuando algo falla, cuando se abre el chat.',
      list: 'Reacciones: blink, wink, look-left, look-center, look-right, look-down, greet, alert, think, celebrate, sleep, wake y signature (su movimiento estrella).',
      notes: {
        ready: 'la respuesta está lista',
        failed: 'algo falló',
        opened: 'se abrió el chat',
        log: 'todo lo que hace, para tus registros o tu analítica'
      }
    },
    frameworks: {
      next: 'En el App Router, úsalo dentro de un componente de cliente y deja que Next empaquete el CSS del paquete.',
      vite: 'Funciona tal cual. Solo si renderizas en el servidor, deja que Vite empaquete el paquete.',
      other: 'Parcel funciona tal cual. Con webpack sin más, agrega los loaders de CSS. Todavía no hay una versión para una etiqueta script.',
      notes: { client: 'usa hooks, así que corre en el cliente', ssrOnly: 'solo si renderizas en el servidor' }
    },
    problems: [
      ['Aparece sin estilos, o la compilación falla con un .css', 'Tu empaquetador no está procesando el CSS del paquete. Next.js: transpilePackages: [\'avatar-ai\']. Vite con renderizado en el servidor: ssr.noExternal: [\'avatar-ai\']. Webpack: agrega css-loader y style-loader.'],
      ['Se duerme en mi chat', 'Es parte de su personalidad. Se despierta con working o speaking, o cuando el puntero se acerca. Para que no se duerma, pasa allowSleep={false}.'],
      ['Se mueve demasiado para mi interfaz', 'Usa energy="calm" o una velocidad menor. autonomous={false} detiene sus hábitos y conserva el parpadeo y la mirada. Sin roam nunca sale de su caja.'],
      ['Quiero muchos en la misma página', 'Adelante: comparten un solo detector del puntero, y cada uno se pausa mientras está fuera de pantalla o la pestaña está en segundo plano.'],
      ['Accesibilidad', 'Cada personaje es role="img" con una etiqueta (la prop label). Sigue prefers-reduced-motion, o puedes fijar reducedMotion tú mismo.'],
      ['¿Puedo usarlo sin React?', 'Todavía no. El motor (AvatarEngine) no depende de React, así que otras versiones son posibles: si necesitas Vue, Svelte o JavaScript sin framework, pídelo en un issue.']
    ],
    nextTitle: 'Y ahora',
    nextStudio: 'Probar cada ajuste en el estudio',
    nextIssue: '¿Algo no funciona? Abre un issue',
    nextBrand: 'Un personaje para tu marca'
  },
  use: {
    title: (name: string) => `Usar a ${name}`,
    npmTitle: 'Con npm',
    npmText: (name: string) => `Instala la librería y trae solo a ${name}: tu app no carga a los demás.`,
    zipTitle: 'Copiar el código',
    zipText: (name: string) => `Descarga a ${name} con el motor, listo para pegar en tu proyecto y cambiarlo a tu gusto.`,
    download: (name: string) => `Descargar a ${name} (.zip)`,
    preparing: 'Preparando…',
    failed: 'No se pudo preparar la descarga. Inténtalo de nuevo.',
    offline: 'Esta versión sin conexión no tiene descargas.',
    offlineLink: 'Descárgalo desde la página del proyecto'
  },
  code: { copy: 'Copiar', copied: 'Copiado' },
  snippets: {
    thinking: 'isThinking: true mientras tu IA genera',
    streaming: 'isStreaming: true mientras se escribe la respuesta',
    anywhere: 'Llámalas desde cualquier parte: cuando termina una tarea, ante un error...',
    allCast: (id: string) => `Con todo el elenco: import { Avatar } from 'avatar-ai' y character="${id}"`
  }
}

export const UI: Record<Lang, Strings> = { en, es }
