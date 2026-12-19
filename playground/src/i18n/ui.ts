/** Interface text of the playground. Spanish is the default; English is one click away. */
export type Lang = 'es' | 'en'

const en = {
  nav: { home: 'Home', playground: 'Playground', gallery: 'Gallery', chat: 'In context', views: 'Views', repo: 'GitHub repository' },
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
  nav: { home: 'Inicio', playground: 'Estudio', gallery: 'Galería', chat: 'En contexto', views: 'Vistas', repo: 'Repositorio en GitHub' },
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
