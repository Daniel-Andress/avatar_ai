# Avatar AI — guía en español

Personajes SVG con vida propia para asistentes de IA y chats. Cada uno tiene su personalidad: estado de ánimo, hábitos, forma de moverse y reacciones al cursor. Se agrega con una línea y basta con avisarle cuándo tu asistente piensa o habla.

```tsx
<Avatar character="green" size={48} working={pensando} speaking={escribiendo} />
```

La referencia completa (todas las props, la API y cómo escribir una personalidad) está en el [README en inglés](../README.md).

La página está en [daniel-andress.github.io/avatar_ai](https://daniel-andress.github.io/avatar_ai/): inicio, estudio (pruebas cada personaje, cambias sus ajustes y copias el código o lo descargas), galería y un chat de prueba. Está en español por defecto y tiene un botón ES/EN en la barra superior. En tu equipo, `npm run dev` abre la misma página y `npm run build:demo` la arma en un solo archivo que funciona sin conexión (`demo/index.html`).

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

## Desarrollo

```bash
npm install
npm run dev          # la página con recarga en vivo
npm test             # pruebas del motor, los personajes, las traducciones y las descargas
npm run typecheck    # TypeScript
npm run build:lib    # el paquete de npm, en dist/
npm run build:site   # la página, en site/ (lo que publica GitHub Pages)
npm run build:demo   # la página en un solo archivo sin conexión, demo/index.html (sin descargas)
```

## Publicar

1. **La página**: cada push a `main` corre las pruebas y publica la página en GitHub Pages (`.github/workflows/pages.yml`; en el repositorio, *Settings → Pages → Source: GitHub Actions*).
2. **Los enlaces**: `playground/src/site.ts` tiene la dirección del repositorio y de la página. Un fork las cambia ahí; mientras una esté vacía, sus enlaces no aparecen.
3. **El paquete**: `npm login` y luego `npm publish`. Antes de publicar se corren las pruebas y se arma `dist/` solos; `npm pack --dry-run` muestra exactamente qué se sube.

## Licencia

En dos partes (detalle en [LICENSE](../LICENSE)):

- **El motor** (`src/core`, `src/react` y el resto del código) es **MIT**.
- **Los personajes** (`src/avatars`) son **gratis para cualquier proyecto, personal o comercial**, y puedes cambiarlos a tu gusto. Lo que no se puede es vender ni redistribuir los personajes en sí, solos o como paquete, kit o librería de avatares.

Para cualquier otra cosa, como un personaje a la medida de tu marca, [abre un issue](https://github.com/Daniel-Andress/avatar_ai/issues).
