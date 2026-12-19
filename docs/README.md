# Avatar AI — guía en español

[![npm](https://img.shields.io/npm/v/avatar-ai?label=npm&color=4f46e5)](https://www.npmjs.com/package/avatar-ai) [![Website](https://img.shields.io/badge/website-try%20it-4f46e5)](https://daniel-andress.github.io/avatar_ai/) [![License](https://img.shields.io/badge/license-MIT%20engine%20%2B%20free%20characters-555)](../LICENSE)

<a href="https://daniel-andress.github.io/avatar_ai/"><img src="media/hero.gif" alt="Ocho personajes de Avatar AI en un escenario oscuro: un cursor le da un toque al caballero, acaricia al orbe verde y pasa rápido junto a la nube, mientras el robot piensa y luego responde" width="960"></a>

Personajes SVG con vida propia para asistentes de IA y chats. Cada uno tiene su personalidad: estado de ánimo, hábitos, forma de moverse y reacciones al cursor. Se agrega con una línea y basta con avisarle cuándo tu asistente piensa o habla.

```tsx
<Avatar character="green" size={48} working={pensando} speaking={escribiendo} />
```

La referencia completa (todas las props, la API y cómo escribir una personalidad) está en el [README en inglés](../README.md).

La página está en [daniel-andress.github.io/avatar_ai](https://daniel-andress.github.io/avatar_ai/): inicio, estudio (pruebas cada personaje, cambias sus ajustes y copias el código o lo descargas), galería, un chat de prueba y una [guía paso a paso](https://daniel-andress.github.io/avatar_ai/#/guide) (instalarlo, conectarlo a tu chat, personalizarlo, frameworks y problemas frecuentes). Está en español por defecto y tiene un botón ES/EN en la barra superior. En tu equipo, `npm run dev` abre la misma página y `npm run build:demo` la arma en un solo archivo que funciona sin conexión (`demo/index.html`).

## Instalar

```bash
npm install avatar-ai
```

- **Solo los personajes que uses** (unos 15 KB comprimidos por el motor y un personaje):

  ```tsx
  import { Avatar } from 'avatar-ai/core'
  import { tealAvatar } from 'avatar-ai/avatars/teal'

  <Avatar character={tealAvatar} size={48} working={pensando} speaking={escribiendo} />
  ```

- **Todo el elenco** (unos 61 KB): `import { Avatar } from 'avatar-ai'` y `<Avatar character="cyan" />`.
- **Copiar el código**: en el estudio de la página, «Usar este personaje» descarga un ZIP con el motor y ese personaje, listo para pegar en tu proyecto y cambiarlo a tu gusto.

Hay tres familias: **minimalistas** (formas suaves y tranquilas), **expresivos** (caras de caricatura con accesorios) y **retro** (pixel art de verdad, animado píxel a píxel como en los juegos de 8 y 16 bits).

## Personajes

| ID | Nombre | Personalidad | Cómo se mueve | Lo que lo hace único |
| --- | --- | --- | --- | --- |
| `green` | **Lima** | Curiosa, hiperactiva y cariñosa | Rebota y salta | Persigue mosquitos, se sonroja si la acaricias, se marea si la tocas mucho |
| `purple` | **Sweep** | Relajado, perezoso, melómano | Se desliza de lado a lado barriendo | Barre, escucha lo-fi y casi nada lo altera |
| `cyan` | **Nube** | Dormilona, soñadora, tierna | Flota y se la lleva el viento | Llueve si la molestas, saca arcoíris si la acaricias, una ráfaga se la lleva |
| `obsidian` | **Noir** | Misterioso, frío, distante | Merodea despacio y se teletransporta | Desaparece y reaparece en otro lado, espía con un ojo, medita, duerme con un ojo abierto |
| `coral` | **Mochi** | Cariñoso, juguetón, gatuno | Saltitos suaves y emboscadas | Se estira como gato, se derrite y ronronea con caricias, bufa si te pasas, duerme hecho pan |
| `indigo` | **Orbita** | Contemplativo, soñador | Flota despacio por el espacio | Su luna se acerca a tu cursor, su anillo gira como trompo, mira las estrellas |
| `mint` | **Drop** | Zen, fluida | Se desliza como el agua | Suelta gotitas con ondas, salpica y se vuelve a formar, se agita si pasas rápido |
| `pearl` | **Eco** | Tranquila, atenta, musical | Flota suavemente | Su voz es una sola onda: escucha, tararea, toca campanitas y se afina; si la tocas, se llena de estática, luego de acople y al final se silencia |
| `blue` | **Bit** | Analítico, preciso, con fallos | Patrulla con pasitos de robot | Escanea, piensa en glifos (? ! %), falla si lo tocas, se reinicia, de noche pone protector de pantalla |
| `orange` | **Spark** | Dramático, ansioso, insomne | Camina nervioso de un lado a otro | Casi tiene ideas, entra en pánico y luego ¡eureka!, chispea de estática, se desmaya teatralmente |
| `pink` | **Blossom** | Dulce, tímida, romántica | Va dando saltitos | Se voltea sonrojada, se ríe con cosquillas, suelta corazones con caricias, tararea |
| `gray` | **Buro** | Agobiado, gruñón, responsable | Se arrastra de vez en cuando | Mira el reloj, toma café, sella papeles, fulmina con la mirada y echa humo, duerme en su escritorio |
| `gold` | **Sunny** | Optimista, alegre, quiere atención | Rebota por todas partes | Rayos que giran, aplausos, combos de estrellas; si lo ignoras se enfurruña y se pone como el sol |
| `teal` | **Rune** | Sabio, teatral, algo vanidoso | Camina píxel a píxel y se teletransporta | Mago encapuchado de 16 bits: lanza hechizos desde su cristal de IA, lee su grimorio, levita, sube de nivel, se protege con un escudo, se duerme junto a una vela |
| `red` | **Kilo** | Valiente, entusiasta, torpe | Marcha de patrulla | Caballero-bot de 8 bits: practica con la espada, caza bichos, bebe pociones para recargar corazones, abre cofres, recibe golpes y parpadea, se sienta junto a una fogata |
| `fuchsia` | **Byte** | Travieso, curioso, glotón | Salta en arcos de píxeles | Blob de píxeles con fotogramas de sprite: se aplasta, se divide en copias, se come píxeles sueltos, se mete en el suelo, se rasga como una mala señal, duerme como un charco |

Minimalistas: Lima, Noir, Mochi, Orbita, Drop y Eco. Retro: Rune, Kilo y Byte. Los demás son expresivos. Los dieciséis usan el mismo motor: miran, parpadean, se aburren, se duermen y reaccionan al cursor, cada uno a su manera.

## Lo esencial

- **Tamaño y velocidad**: `size` (píxeles) y `speed` (1 = normal, 0.5 = la mitad, 2 = el doble).
- **Energía**: `energy="calm" | "normal" | "lively"`, qué tan inquieto es y cuánto tarda en dormirse.
- **Estado de tu asistente**: `working` mientras piensa, `speaking` mientras responde.
- **Espacio para moverse**: `roam` (`true` = una franja del triple de su tamaño; un número = ancho en píxeles). Sin `roam` se queda en su caja y no descuadra el diseño.
- **Colores**: `palette={{ base: '#f472b6' }}`; cada personaje publica sus claves en `palette`.
- **Comportamiento**: `autonomous`, `allowSleep`, `interactive` y `trackPointer` (todos activos por defecto).
- **Desde tu código**: con `ref` tienes `react('celebrate')`, `play('chase')`, `simulate('poke')` y `getMood()`.
- **Personajes retro propios**: `PixelSprite` dibuja un sprite a partir de filas de texto (cada carácter es un píxel con su clase CSS, así los colores siguen saliendo de la paleta); `pixelEllipse` y `pixelText` ayudan con formas redondas y letreros. Con la clase `ag-retro`, los movimientos compartidos avanzan píxel a píxel.
- **Textos en otro idioma**: la librería trae sus textos en inglés; cada evento de actividad tiene un `id` estable junto a su `label`, así tu app puede mostrar su propia traducción (el playground lo hace en `playground/src/i18n/`).

## Conectarlo a tu chat

Con el [AI SDK de Vercel](https://ai-sdk.dev), `useChat` ya te da los dos estados:

```tsx
const { messages, sendMessage, status } = useChat()

<Avatar character="green" working={status === 'submitted'} speaking={status === 'streaming'} />
```

`submitted` dura hasta que el servidor envía el primer trozo de la respuesta, así el personaje piensa mientras trabaja el modelo; `streaming` dura mientras llega la respuesta. Si tu ruta usa `streamText`, pasa `sendReasoning: false` a `toUIMessageStreamResponse()`: si no, el razonamiento del modelo cuenta como primer trozo y el personaje empieza a hablar mientras el modelo todavía piensa. Con cualquier otro chat es igual: `working` mientras esperas el primer token y `speaking` mientras llegan.

[`examples/ai-chat`](../examples/ai-chat) es un chat completo con Claude en Next.js hecho así. Sin credenciales funciona en modo demo.

## Desarrollo

```bash
npm install
npm run dev          # la página con recarga en vivo
npm test             # pruebas del motor, los personajes, las traducciones y las descargas
npm run typecheck    # TypeScript
npm run build:lib    # el paquete de npm, en dist/
npm run build:site   # la página, en site/ (lo que publica GitHub Pages)
npm run build:demo   # la página en un solo archivo sin conexión, demo/index.html (sin descargas)
npm run media        # vuelve a grabar docs/media/hero.gif y playground/public/social.png (necesita Chrome o Edge, y ffmpeg)
```

## Publicar

1. **La página**: cada push a `main` corre las pruebas y publica la página en GitHub Pages (`.github/workflows/pages.yml`; en el repositorio, *Settings → Pages → Source: GitHub Actions*).
2. **Los enlaces**: `playground/src/site.ts` tiene la dirección del repositorio y de la página. Un fork las cambia ahí; mientras una esté vacía, sus enlaces no aparecen.
3. **El paquete**: `npm login` y luego `npm publish --tag latest` (mientras la versión sea beta, npm pide una etiqueta; `latest` es la que instala `npm install avatar-ai`). Antes de publicar se corren las pruebas y se arma `dist/` solos; `npm pack --dry-run` muestra exactamente qué se sube.

## Licencia

En dos partes (detalle en [LICENSE](../LICENSE)):

- **El motor** (`src/core`, `src/react` y el resto del código) es **MIT**.
- **Los personajes** (`src/avatars`) son **gratis para cualquier proyecto, personal o comercial**, y puedes cambiarlos a tu gusto. Lo que no se puede es vender ni redistribuir los personajes en sí, solos o como paquete, kit o librería de avatares.

Para una licencia comercial, mira la sección siguiente.

## Un personaje para tu marca

¿Quieres una mascota propia? Diseño personajes nuevos con tus colores y tu estilo, con una personalidad a la medida: hábitos, un movimiento estrella y reacciones con el tono de tu marca. Se entregan con este mismo motor y con licencia comercial. **[Pide el tuyo](https://github.com/Daniel-Andress/avatar_ai/issues/new?template=custom-character.yml)**. El mismo formulario sirve para pedir licencias comerciales de kits, plantillas y productos.

Errores e ideas: [abre un issue](https://github.com/Daniel-Andress/avatar_ai/issues/new/choose).
