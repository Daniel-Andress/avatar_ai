import type { Action, Personality } from '../../core/personality'

const treasure: Action = (ctx) => {
  ctx.activity('treasure')
  ctx.express('surprised')
  ctx.look({ x: ctx.face.facing, y: 0.6 })
  ctx.later(800, () => {
    ctx.express('proud')
    ctx.look({ x: ctx.face.facing * 0.6, y: -0.8 })
  })
  ctx.later(1300, () => ctx.move('jump'))
  return 3000
}

const swing: Action = (ctx) => {
  ctx.activity('swing')
  ctx.express('focused')
  ctx.look({ x: ctx.face.facing, y: 0 })
  ctx.later(1700, () => ctx.express('proud'))
  return 2100
}

const victory: Action = (ctx) => {
  ctx.activity('victory')
  ctx.move('jump')
  ctx.express('proud')
  ctx.look({ x: 0, y: -0.6 })
  return 1900
}

/**
 * Kilo: a brave, eager and slightly clumsy 8-bit knight-bot. It patrols, practises its sword,
 * hunts bugs, drinks potions to refill its hearts and finds treasure. Poke it and it blocks with
 * its shield; keep going and it takes a hit (and flickers like in old games); overdo it and it's
 * knocked out. Sleepy, it lights a campfire and sits by it.
 */
export const kiloPersonality: Personality = {
  gaze: { followRadius: 760, attentionRadius: 240, memoryMs: 2600 },
  blink: { intervalMs: [2200, 6000], doubleChance: 0.12 },
  idle: { intervalMs: [1400, 4200], restWeight: 7 },
  sleep: {
    drowsyAfterMs: 42_000,
    sleepAfterMs: 72_000,
    wakeRadius: 260,
    drowsyActivity: 'campfire',
    asleepActivity: 'camp'
  },
  temper: { pokeAnnoyance: 0.2, halfLifeMs: 2800 },
  touch: { petDistance: 240, dashSpeed: 2.3 },
  locomotion: { gait: 'walk', pace: 0.6 },
  basics: { glance: 14, wander: 6, stare: 8, 'double-blink': 4, wink: 4, doze: 2, distracted: 4 },
  signature: 'treasure',
  habits: {
    treasure: {
      label: 'Finds a treasure',
      weight: 8,
      cooldownMs: [20_000, 50_000],
      initialDelayMs: [8000, 20_000],
      run: treasure
    },
    patrol: {
      label: 'Patrols',
      weight: 11,
      cooldownMs: 5000,
      run: (ctx) => {
        const ms = ctx.wander({ gait: 'walk', pace: 0.6 })
        ctx.express('focused')
        ctx.look({ x: ctx.face.facing * 0.8, y: 0 }, false)
        return ms + 250
      }
    },
    swing: {
      label: 'Practises its sword',
      weight: 8,
      cooldownMs: [12_000, 30_000],
      run: swing
    },
    hunt: {
      label: 'Hunts a bug',
      weight: 6,
      cooldownMs: [16_000, 40_000],
      run: (ctx) => {
        ctx.activity('hunt')
        ctx.express('focused')
        ctx.look({ x: ctx.face.facing, y: 0.7 })
        ctx.later(1300, () => ctx.express('proud'))
        return 2300
      }
    },
    potion: {
      label: 'Drinks a potion',
      weight: 5,
      cooldownMs: [24_000, 60_000],
      run: (ctx) => {
        ctx.activity('potion')
        ctx.express('happy')
        ctx.look({ x: 0, y: -0.4 })
        ctx.later(1700, () => ctx.move('boing'))
        return 2300
      }
    },
    salute: {
      label: 'Salutes',
      weight: 4,
      cooldownMs: [16_000, 40_000],
      run: (ctx) => {
        ctx.activity('salute')
        ctx.look({ x: 0, y: 0.2 })
        return 1400
      }
    },
    'sleep-talk': {
      label: 'Talks in its sleep',
      weight: 5,
      when: ['asleep'],
      minStateMs: 8000,
      cooldownMs: [14_000, 30_000],
      run: (ctx) => {
        ctx.activity('think')
        return 2000
      }
    }
  },
  reactions: {
    hover: (ctx) => {
      ctx.activity('salute')
      return 1100
    },
    approach: (ctx) => {
      ctx.activity('ready')
      ctx.later(700, () => {
        ctx.activity(null)
        ctx.express('happy')
      })
      return 1200
    },
    poke: (ctx) => {
      const combo = ctx.input.combo ?? 1
      if (combo >= 3) {
        ctx.activity('hit')
        ctx.express('nervous')
        return 1300
      }
      ctx.activity('block')
      return 900
    },
    overwhelmed: (ctx) => {
      ctx.activity('ko')
      ctx.later(2400, () => {
        ctx.activity(null)
        ctx.move('jump')
        ctx.express('grumpy')
      })
      return 3400
    },
    pet: (ctx) => {
      ctx.activity('cheer')
      ctx.move('boing')
      return 1700
    },
    dash: (ctx) => {
      const direction = ctx.input.direction ?? 1
      // Faces the gust with the shield up.
      ctx.patch({ facing: direction === 1 ? -1 : 1 })
      ctx.activity('brace')
      ctx.move('glide')
      return 1400
    },
    greet: (ctx) => {
      ctx.activity('salute')
      ctx.move('nod')
      return 1300
    },
    alert: (ctx) => {
      ctx.activity('ready')
      ctx.move('jump')
      return 1500
    },
    think: (ctx) => {
      ctx.activity('think')
      ctx.express('focused')
      ctx.look({ x: 0.5, y: -0.7 })
      return 2200
    },
    celebrate: victory,
    wake: (ctx) => {
      ctx.activity('ready')
      ctx.move('jump')
      ctx.later(800, () => ctx.activity(null))
      return 1300
    },
    startle: (ctx) => {
      ctx.activity('ready')
      ctx.move('jump')
      ctx.express('surprised')
      return 1300
    }
  },
  working: {
    expression: 'focused',
    stepMs: [500, 1000],
    blinkChance: 0.05,
    doneExpression: 'proud',
    doneMotion: 'jump'
  }
}
