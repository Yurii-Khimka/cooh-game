import { COLOURS } from '../rules/save'
import type { AcidName } from '../rules/acids'
import type { AtomKind } from '../rules/atoms'
import type { CellBody } from '../rules/cell'
import { moleculeOf } from '../rules/molecules'
import type { Organelle, OrganelleKind } from '../rules/organelles'
import { atomOfWay, noEvolution, WAYS, type Evolution } from '../rules/evolution'
import { texts } from '../texts/en'
import type { Organism } from '../rules/organism'
import { newPath } from '../rules/path'
import type { Save } from '../rules/save'
import { drawPortrait } from '../view/portrait'
import { theme } from '../view/theme'
import { element } from './dom'
import { icons } from './icons'
import { drawMolecule } from './moleculeDrawing'
import { svgElement } from './svg'

/**
 * The small moving pictures of the help, three for each stage and for evolution. Places are on a field of 300 × 216.
 * `go`: moves to the point and stays; `join`: moves there and disappears in the other thing;
 * `appear` and `vanish`: in the middle of the scene; `bob`: drifts.
 */
interface Motion {
  how?: 'go' | 'join' | 'appear' | 'vanish' | 'bob'
  to?: readonly [x: number, y: number]
  late?: number
}

export type Scene = () => HTMLElement[]

const SHARP = 150

function put(x: number, y: number, size: number, node: Element, { how, to, late }: Motion = {}): HTMLElement {
  const place = element('span', how ?? '', node)
  const set = (name: string, value: number): void => place.style.setProperty(`--${name}`, `${value}`)
  set('x', x)
  set('y', y)
  set('size', size)
  if (to) {
    set('dx', to[0] - x)
    set('dy', to[1] - y)
  }
  if (late) place.style.animationDelay = `${late}s`
  return place
}

function ball(colour: string, letter = ''): HTMLElement {
  const node = element('i', 'ball', letter)
  node.style.setProperty('--colour', colour)
  return node
}

const atom = (x: number, y: number, kind: AtomKind, motion?: Motion, size = 46): HTMLElement =>
  put(x, y, size, ball(theme.atoms[kind], kind), motion)
const acid = (x: number, y: number, name: AcidName, motion?: Motion): HTMLElement =>
  put(x, y, 30, ball(theme.acids[name]), motion)
const molecule = (x: number, y: number, formula: string, size: number, motion?: Motion): HTMLElement =>
  put(x, y, size, drawMolecule(moleculeOf(formula)), motion)
const word = (x: number, y: number, text: string, motion?: Motion): HTMLElement =>
  put(x, y, 200, element('em', '', text), motion)
const spark = (x: number, y: number, late = 0): HTMLElement =>
  put(x, y, 12, element('i', 'spark'), { how: 'join', to: [208, 106], late })
const ring = (x: number, y: number): HTMLElement => put(x, y, 100, element('i', 'ring'))
const mouse = (x: number, y: number, motion?: Motion): HTMLElement =>
  put(
    x,
    y,
    24,
    svgElement('svg', { viewBox: '0 0 24 24', class: 'mouse' }, svgElement('path', { d: icons.mouse })),
    motion,
  )

function chain(
  x: number,
  y: number,
  names: readonly AcidName[],
  radius: number,
  motion?: Motion,
): HTMLElement[] {
  return names.map((name, i) => {
    const angle = (i / names.length) * Math.PI * 2
    return acid(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, name, motion)
  })
}

const made = (kind: OrganelleKind, look: number, name: AcidName): Organelle => ({
  kind,
  look,
  chain: Array<AcidName>(10).fill(name),
})
const ORGANELLES = {
  energy: made('mitochondrion', 1, 'glycine'),
  room: made('vacuole', 2, 'alanine'),
  chance: made('ribosome', 3, 'serine'),
  sparks: made('droplet', 4, 'valine'),
}
const OWN = [ORGANELLES.energy, ORGANELLES.room, ORGANELLES.chance]
const FOREIGN = [ORGANELLES.sparks, made('droplet', 1, 'valine'), made('droplet', 2, 'valine')]
const JELLYFISH: Organism = { family: 'jellyfish', seed: 7, version: 1, name: '', evolution: noEvolution() }
const EVOLVED: Evolution = {
  ...noEvolution(),
  ways: {
    collect: { count: 3, gain: 0, mark: 'feelers' },
    recover: { count: 0, gain: 0, mark: null },
    hold: { count: 2, gain: 0, mark: 'beads' },
    keep: { count: 0, gain: 0, mark: null },
  },
}
const BEAN: Organism = { family: 'bean', seed: 3, version: 1, name: '', evolution: noEvolution() }

function creature(
  x: number,
  y: number,
  size: number,
  { organelles, count = 0, look = 1, isAsleep = false, organism = null }: Creature,
  motion?: Motion,
): HTMLElement {
  const others: CellBody[] = Array.from({ length: Math.max(0, count - 1) }, () => ({ look, organelles }))
  const save: Save = {
    version: 1,
    colours: COLOURS,
    savedAt: 0,
    time: 0,
    formula: 'NH₂CH₂COOH',
    energy: 0,
    hasTried: true,
    defence: 0,
    discovered: [],
    chain: [],
    organelles: [...organelles],
    acids: [],
    molecules: [],
    visitors: [],
    spaceLevel: 0,
    cell: count > 0 ? { look, layout: 'brick', copy: 0, others } : null,
    strangers: [],
    organism,
    path: newPath(),
  }
  return put(x, y, size, drawPortrait(save, isAsleep, SHARP), motion)
}

interface Creature {
  organelles: readonly Organelle[]
  /** How many cells. None: the organelles are free. */
  count?: number
  look?: number
  isAsleep?: boolean
  organism?: Organism | null
}

const one = (organelle: Organelle): Creature => ({ organelles: [organelle] })
const cells = (count: number): Creature => ({ organelles: OWN, count })
const jellyfish: Creature = { organelles: OWN, count: 4, organism: JELLYFISH }
const bean: Creature = { organelles: OWN, count: 4, organism: BEAN }
const guest: Creature = { organelles: FOREIGN, count: 4, look: 4, organism: { ...BEAN, seed: 8 } }

/** In the order of `texts.help.stages`. The last page is evolution. */
export const SCENES: readonly (readonly [Scene, Scene, Scene])[] = [
  [
    () => [atom(80, 140, 'O', { how: 'go', to: [200, 80] }), mouse(225, 85)],
    () => [spark(60, 80), spark(40, 120, 0.4), spark(70, 150, 0.8), put(215, 106, 62, element('i', 'fill'))],
    () => [atom(115, 112, 'O'), atom(240, 75, 'H', { how: 'go', to: [158, 105] }), ring(130, 110)],
  ],
  [
    () => [
      molecule(130, 105, 'CH₂O', 130),
      atom(255, 60, 'O', { how: 'join', to: [165, 96] }, 34),
      atom(120, 150, 'H', { how: 'join', to: [50, 190] }, 30),
    ],
    () => [
      molecule(95, 100, 'CH₃OH', 130),
      molecule(212, 100, 'CO₂', 110, { how: 'bob' }),
      word(156, 188, '+ energy · + defence'),
    ],
    () => [molecule(150, 108, 'NH₂CH₂COOH', 190)],
  ],
  [
    () => [
      ...chain(120, 108, ['glycine', 'serine', 'alanine', 'glycine', 'valine'], 44),
      acid(255, 80, 'serine', { how: 'go', to: [166, 106] }),
      ring(125, 108),
    ],
    () => [
      ...chain(95, 108, ['glycine', 'serine', 'alanine', 'glycine'], 32),
      ...(['valine', 'serine', 'alanine'] as const).map((name, i) =>
        acid(215 + i * 28, 90, name, { how: 'go', to: [156 + i * 28, 106] }),
      ),
    ],
    () => [
      ...chain(
        150,
        108,
        [
          'glycine',
          'valine',
          'glycine',
          'alanine',
          'glycine',
          'serine',
          'glycine',
          'glycine',
          'serine',
          'glycine',
        ],
        62,
        { how: 'vanish' },
      ),
      creature(150, 108, 180, one(ORGANELLES.energy), { how: 'appear' }),
    ],
  ],
  [
    () =>
      (Object.keys(ORGANELLES) as (keyof typeof ORGANELLES)[]).flatMap((gives, i) => {
        const [x, y] = [80 + (i % 2) * 140, 58 + Math.floor(i / 2) * 94]
        return [creature(x, y, 100, one(ORGANELLES[gives])), word(x, y + 40, gives)]
      }),
    () => [
      creature(110, 108, 130, one(ORGANELLES.energy)),
      creature(245, 75, 110, one(ORGANELLES.sparks), { how: 'go', to: [188, 112] }),
      ring(150, 110),
    ],
    () => [
      creature(110, 75, 95, one(ORGANELLES.energy), { how: 'vanish' }),
      creature(190, 75, 95, one(ORGANELLES.room), { how: 'vanish' }),
      creature(150, 145, 95, one(ORGANELLES.chance), { how: 'vanish' }),
      creature(150, 108, 190, cells(1), { how: 'appear' }),
    ],
  ],
  [
    () => [
      creature(110, 108, 165, cells(1)),
      atom(265, 60, 'O', { how: 'join', to: [150, 96] }, 34),
      molecule(250, 160, 'CO₂', 62, { how: 'bob' }),
    ],
    () => [
      creature(48, 108, 92, cells(1)),
      creature(138, 108, 118, cells(2)),
      creature(242, 108, 130, cells(4)),
      word(90, 180, '→'),
      word(190, 180, '→'),
    ],
    () => [
      creature(90, 128, 125, cells(2)),
      creature(215, 90, 160, { organelles: FOREIGN, count: 1, look: 4 }, { how: 'bob' }),
    ],
  ],
  [
    () => [
      creature(105, 108, 170, jellyfish),
      atom(262, 65, 'O', { how: 'join', to: [140, 100] }, 34),
      acid(255, 155, 'glycine', { how: 'join', to: [140, 118], late: 0.5 }),
      word(215, 110, '× 2', { how: 'appear' }),
    ],
    () => [
      creature(85, 108, 145, jellyfish, { how: 'go', to: [135, 108] }),
      creature(205, 100, 90, cells(1), { how: 'go', to: [245, 84] }),
      mouse(190, 125, { how: 'go', to: [238, 108] }),
    ],
    () => [
      creature(98, 108, 126, { ...jellyfish, isAsleep: true }),
      put(222, 108, 104, element('i', 'empty', '+')),
    ],
  ],
  [
    () => [
      put(52, 108, 62, element('i', 'fill')),
      creature(185, 108, 165, bean, { how: 'vanish' }),
      creature(185, 108, 165, { ...bean, organism: { ...BEAN, evolution: EVOLVED } }, { how: 'appear' }),
    ],
    () =>
      WAYS.flatMap((way, i) => {
        const [x, y] = [85 + (i % 2) * 130, 50 + Math.floor(i / 2) * 98]
        return [atom(x, y, atomOfWay(way), { how: 'bob' }), word(x, y + 40, texts.evolution.names[way])]
      }),
    () => [
      put(232, 108, 190, element('i', 'glow')),
      creature(80, 108, 135, bean),
      creature(262, 108, 135, guest, { how: 'go', to: [218, 108] }),
      ring(148, 108),
    ],
  ],
]
