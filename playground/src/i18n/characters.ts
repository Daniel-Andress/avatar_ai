/**
 * Spanish text for the built-in characters. The library itself stays in English (its metadata is
 * part of the public API); the playground shows these instead and falls back to English for any
 * character or habit that is not listed here, such as one added by the community.
 */
export interface CharacterText {
  tagline: string
  description: string
  traits: string[]
  movement: string
  habits: Record<string, string>
}

export const CHARACTERS_ES: Record<string, CharacterText> = {
  green: {
    tagline: 'Orbe cítrico juguetón',
    description:
      'Curioso e hiperactivo, como un cachorro. Rebota por todas partes, se inclina hacia todo lo que se mueve, adora la atención y se marea si te pasas. Si lo dejas solo, baja el ritmo, se sienta y toma una siesta hasta que un mosquito lo despierta.',
    traits: ['Curioso', 'Hiperactivo', 'Cariñoso', 'Se distrae fácil'],
    movement: 'Rebota y salta por todas partes',
    habits: {
      chase: 'Persigue un mosquito',
      bounce: 'Rebota de alegría',
      hop: 'Da saltitos',
      wiggle: 'Se menea feliz',
      sigh: 'Suspira, aburrido',
      'wake-call': 'Un mosquito lo despierta'
    }
  },
  obsidian: {
    tagline: 'Orbe eclipse minimalista',
    description:
      'Misterioso y sereno. Un orbe oscuro y mate que observa más de lo que se mueve. Se funde con la oscuridad y reaparece en otro lugar, te mira de reojo, medita en el aire y duerme con un ojo abierto. Si lo tocas demasiado, simplemente desaparece.',
    traits: ['Misterioso', 'Sereno', 'Distante', 'Sueño ligero'],
    movement: 'Merodea despacio y se teletransporta',
    habits: {
      vanish: 'Desaparece y reaparece',
      peek: 'Te mira de reojo',
      meditate: 'Medita',
      prowl: 'Merodea como una sombra',
      eclipse: 'Halo de eclipse',
      'one-eye': 'Duerme con un ojo abierto'
    }
  },
  coral: {
    tagline: 'Gelatina coral minimalista',
    description:
      'Cariñoso y suave, con alma de gato. Una gelatina coral que tiembla, se estira, acecha al cursor y se lanza sobre él, amasa antes de la siesta y duerme hecho un pan. Acarícialo y se derrite en un charco sonrojado; tócalo demasiado y se esponja y bufa.',
    traits: ['Cariñoso', 'Juguetón', 'Gatuno', 'Arisco si lo tocan'],
    movement: 'Saltitos suaves y emboscadas',
    habits: {
      stretch: 'Se estira como un gato',
      jiggle: 'Tiembla como gelatina',
      pounce: 'Acecha y salta',
      pulse: 'Pulso acogedor',
      knead: 'Amasa antes de la siesta'
    }
  },
  indigo: {
    tagline: 'Planeta con anillo minimalista',
    description:
      'Un planetita contemplativo. Deriva despacio por el espacio, mira las estrellas y gira como un trompo cuando se emociona. Su luna tiene voluntad propia: se desliza por el anillo hacia lo que Orbita mire, incluido tu cursor.',
    traits: ['Contemplativo', 'Soñador', 'Tranquilo', 'Mira las estrellas'],
    movement: 'Deriva despacio por el espacio',
    habits: {
      orbit: 'La luna da la vuelta',
      stargaze: 'Mira las estrellas',
      spin: 'Gira como un trompo',
      drift: 'Deriva por el espacio',
      'dream-orbit': 'Sueña con el espacio'
    }
  },
  mint: {
    tagline: 'Gota de rocío minimalista',
    description:
      'Zen y un poco tímida. Una gota de rocío color menta que respira despacio, lanza gotitas que hacen ondas en el suelo y se desliza como el agua. Si te acercas, se sonroja y mira hacia otro lado; una ráfaga la hace chapotear; si la molestas, se deshace en un charco y luego se vuelve a juntar. Dormida, gotea.',
    traits: ['Zen', 'Fluida', 'Tímida', 'Se agita fácil'],
    movement: 'Se desliza como el agua',
    habits: {
      flick: 'Lanza una gotita',
      breathe: 'Respira hondo',
      slide: 'Se desliza',
      ripple: 'Ondas tranquilas',
      leak: 'Gotea dormida'
    }
  },
  pearl: {
    tagline: 'Perla de voz minimalista',
    description:
      'Tranquila, atenta y musical. Una perla iridiscente cuya voz es una sola línea: respira en reposo, crece cuando escucha, baila mientras habla, se acelera mientras piensa y se aplana cuando duerme. Toca campanitas, tararea melodías, afina su propia voz y envía ecos. Tócala y hace «blip»; sigue y se llena de estática, luego de acople; si te pasas, se silencia un rato.',
    traits: ['Tranquila', 'Atenta', 'Musical', 'Sensible'],
    movement: 'Flota suavemente',
    habits: {
      chime: 'Toca una campanita',
      hum: 'Tararea una melodía',
      listen: 'Escucha con atención',
      tune: 'Afina su voz',
      echo: 'Envía un eco',
      drift: 'Flota a la deriva',
      murmur: 'Tararea dormida'
    }
  },
  blue: {
    tagline: 'Cibercubo analítico',
    description:
      'Analítico y preciso. Un cibercubo con visor OLED que escanea cosas, envía señales con su antena, piensa en glifos (? ! %) y patrulla. Tócalo y falla; si te pasas, se reinicia. Con sueño, avisa que tiene poca batería; dormido, muestra un protector de pantalla.',
    traits: ['Analítico', 'Preciso', 'Nerd', 'Propenso a fallas'],
    movement: 'Patrulla con pasitos de robot',
    habits: {
      scan: 'Escaneo holográfico',
      signal: 'Envía una señal',
      compute: 'Hace cálculos',
      puzzle: 'Resuelve un acertijo',
      patrol: 'Patrulla',
      glitch: 'Falla'
    }
  },
  orange: {
    tagline: 'Triángulo puntiagudo y dramático',
    description:
      'Dramático, ansioso y lleno de energía. Camina de un lado a otro, suda, casi tiene una idea (el foco parpadea y se apaga), entra en pánico y luego encuentra su eureka. Acarícialo y chisporrotea de estática; si te pasas, se desmaya teatralmente. Le cuesta muchísimo dormirse.',
    traits: ['Dramático', 'Ansioso', 'Enérgico', 'Insomne'],
    movement: 'Camina de un lado a otro',
    habits: {
      eureka: 'Del pánico al eureka',
      pace: 'Camina nervioso',
      flicker: 'Casi tiene una idea',
      worry: 'Se preocupa',
      jolt: 'Se despierta de golpe',
      twitch: 'Se sacude dormido'
    }
  },
  purple: {
    tagline: 'Barredor lo-fi relajado',
    description:
      'Relajado y un poco perezoso. Se desliza barriendo el suelo, mueve la cabeza al ritmo de la música de sus audífonos y bosteza mucho. Es casi imposible molestarlo: tócalo bastante y simplemente se aleja deslizándose. Se duerme con la música todavía sonando.',
    traits: ['Relajado', 'Perezoso', 'Imperturbable', 'Melómano'],
    movement: 'Se desliza de lado a lado, barriendo',
    habits: {
      sweep: 'Barre el suelo',
      vibe: 'Disfruta el lo-fi',
      stroll: 'Se desliza de un lado a otro',
      yawn: 'Bosteza',
      'nod-off': 'Cabecea al ritmo'
    }
  },
  pink: {
    tagline: 'Dulce espíritu sakura',
    description:
      'Dulce, tímido y romántico. Tararea melodías, hace florecer la flor de su moño, sueña despierto y da saltitos. Se voltea sonrojado cuando el cursor se acerca, se ríe cuando lo tocas, suelta corazones cuando lo acaricias y hace pucheros si te pasas. Dormido, su flor se cierra.',
    traits: ['Dulce', 'Tímido', 'Romántico', 'Cosquilloso'],
    movement: 'Da saltitos feliz',
    habits: {
      blossom: 'Lluvia de flores de cerezo',
      hum: 'Tararea una melodía',
      bloom: 'Hace florecer su flor',
      daydream: 'Sueña despierto',
      skip: 'Da saltitos',
      giggle: 'Se ríe solo',
      'sweet-dream': 'Dulces sueños'
    }
  },
  gray: {
    tagline: 'Bot de oficina agobiado',
    description:
      'Agobiado de trabajo y gruñón, pero responsable. Mira su reloj y suspira, toma café para no dormirse, sella papeles y se acomoda la corbata torcida. Si lo molestas, te fulmina con la mirada (su pantalla se pone roja); si insistes, echa humo. Acarícialo y, en secreto, se siente halagado. Se duerme en el escritorio y se despierta de un salto.',
    traits: ['Agobiado', 'Gruñón', 'Responsable', 'Cafeinado'],
    movement: 'Arrastra los pies de vez en cuando',
    habits: {
      files: 'Revisa expedientes',
      watch: 'Mira la hora',
      sigh: 'Suspira',
      coffee: 'Pausa para el café',
      stamp: 'Sella papeles',
      tie: 'Se acomoda la corbata',
      trudge: 'Va arrastrando los pies',
      snore: 'Ronca en su escritorio'
    }
  },
  gold: {
    tagline: 'Estrella optimista y radiante',
    description:
      'Un optimista radiante. Sus rayos giran todo el tiempo y dan vueltas cuando está feliz; aplaude, rebota por todas partes y estalla en estrellas doradas. Cada toque seguido suma una estrella a su combo. Si lo ignoras, intenta llamar tu atención, luego se enfurruña y el sol se pone tras el horizonte. Se despierta con un amanecer.',
    traits: ['Optimista', 'Alegre', 'Extrovertido', 'Necesita atención'],
    movement: 'Rebota por todas partes',
    habits: {
      burst: 'Estallido de estrellas doradas',
      shine: 'Gira sus rayos',
      clap: 'Aplaude',
      bounce: 'Rebota',
      wave: 'Saluda con la mano',
      'seek-attention': 'Busca atención',
      sulk: 'Se enfurruña',
      twinkle: 'Lucero de la tarde'
    }
  },
  cyan: {
    tagline: 'Nube dormilona y soñadora',
    description:
      'Dormilona y soñadora. Flota con la brisa, sueña despierta y bosteza, y eso solo le da más sueño. Tiene el sueño pesado: hay que acercarse muchísimo para despertarla. Si la tocas demasiado, llueve un poquito; si la acaricias, sale un arcoíris. Un movimiento rápido del cursor se la lleva como el viento.',
    traits: ['Dormilona', 'Soñadora', 'Suave', 'Malhumorada si la molestan'],
    movement: 'Flota y se deja llevar por el viento',
    habits: {
      drift: 'Se deja llevar por la brisa',
      daydream: 'Sueña despierta',
      puff: 'Se infla',
      yawn: 'Bosteza (y le da más sueño)',
      'drift-off': 'Se va quedando dormida',
      snore: 'Ronca',
      'sleep-drift': 'Flota dormida'
    }
  },
  teal: {
    tagline: 'Mago de 16 bits',
    description:
      'Sabio, teatral y un poco vanidoso. Un mago encapuchado de 16 bits cuyos ojos brillan en la oscuridad de su capucha. Lanza hechizos desde el cristal de IA de su bastón, lee su grimorio, levita meditando y a veces sube de nivel. Tócalo y levanta un escudo; si te pasas, el hechizo le sale mal y se teletransporta lejos. Con sueño, enciende una vela y se queda dormido a su lado.',
    traits: ['Sabio', 'Teatral', 'Misterioso', 'Algo vanidoso'],
    movement: 'Camina píxel a píxel y se teletransporta',
    habits: {
      spell: 'Lanza un hechizo',
      grimoire: 'Lee su grimorio',
      levitate: 'Levita meditando',
      ponder: 'Reflexiona',
      stroll: 'Pasea con su bastón',
      blink: 'Se teletransporta',
      'level-up': 'Sube de nivel',
      dream: 'Sueña con magia'
    }
  },
  red: {
    tagline: 'Caballero-bot de 8 bits',
    description:
      'Valiente, entusiasta y un poco torpe. Un caballero-bot de 8 bits con visor en T, espada y escudo. Patrulla, practica con la espada, caza bichos, bebe pociones para recargar sus corazones y encuentra cofres del tesoro. Tócalo y se cubre; sigue y recibe un golpe y parpadea como en los juegos de antes; si te pasas, queda noqueado. Con sueño, prende una fogata y se sienta junto a ella.',
    traits: ['Valiente', 'Entusiasta', 'Leal', 'Torpe'],
    movement: 'Marcha de patrulla',
    habits: {
      treasure: 'Encuentra un tesoro',
      patrol: 'Patrulla',
      swing: 'Practica con la espada',
      hunt: 'Caza un bicho',
      potion: 'Bebe una poción',
      salute: 'Saluda',
      'sleep-talk': 'Habla dormido'
    }
  },
  fuchsia: {
    tagline: 'Blob de píxeles en baja resolución',
    description:
      'Travieso, curioso y glotón. Un blob de píxeles gruesos que cambia de forma con fotogramas de sprite de verdad: se aplasta, se estira, se divide en copias pequeñas, se come píxeles sueltos y se mete en el suelo para salir en otro lugar. Tócalo y se ríe; sigue y su imagen se rasga como una mala señal; si te pasas, se desarma y luego se vuelve a armar de golpe. Duerme como un charco con un cursor parpadeando.',
    traits: ['Travieso', 'Curioso', 'Glotón', 'Hiperactivo'],
    movement: 'Salta en arcos de píxeles',
    habits: {
      split: 'Se divide en copias',
      munch: 'Se come píxeles sueltos',
      hop: 'Da saltitos',
      bounce: 'Rebota',
      dig: 'Se mete en el suelo',
      curious: 'Se pone curioso',
      tear: 'Falla la señal',
      twitch: 'Se sacude dormido'
    }
  }
}

/** Spanish labels for the engine's own vocabulary, by id. */
export const LABELS_ES = {
  reactions: {
    blink: 'Parpadear',
    wink: 'Guiñar',
    'look-left': 'Mirar a la izquierda',
    'look-center': 'Mirar al frente',
    'look-right': 'Mirar a la derecha',
    'look-down': 'Mirar abajo',
    greet: 'Saludar',
    alert: 'Alerta',
    think: 'Pensar',
    celebrate: 'Celebrar',
    sleep: 'Dormirse',
    wake: 'Despertar',
    signature: 'Movimiento estrella'
  } as Record<string, string>,
  interactions: {
    poke: { label: 'Tocar', hint: 'Haz clic o tócalo' },
    pet: { label: 'Acariciar', hint: 'Pásale el cursor por encima' },
    approach: { label: 'Acercarse', hint: 'Acerca el cursor' },
    dash: { label: 'Ráfaga', hint: 'Pasa el cursor rápido junto a él' }
  } as Record<string, { label: string; hint: string }>,
  basics: {
    glance: 'Mira alrededor',
    wander: 'Deja vagar la mirada',
    stare: 'Mira al frente',
    'double-blink': 'Parpadea dos veces',
    wink: 'Guiña un ojo',
    doze: 'Cabecea un momento',
    distracted: 'Se distrae'
  } as Record<string, string>,
  /** What the engine reports on its own: touches, sleep and work. */
  events: {
    hover: 'Te notó',
    approach: 'Te ve venir',
    poke: 'Lo tocaste',
    pet: 'Le hacen cariño',
    dash: 'Lo atrapó una ráfaga',
    overwhelmed: 'Ya tuvo suficiente',
    drowse: 'Le está dando sueño',
    'fall-asleep': 'Se durmió',
    wake: 'Se despertó',
    startle: 'Se despertó asustado',
    'work-start': 'Empezó a trabajar',
    working: 'Trabajando',
    'work-done': 'Terminó de trabajar'
  } as Record<string, string>
}
