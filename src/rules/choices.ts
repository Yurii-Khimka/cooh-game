import { ACID_FAMILIES, ACIDS, acidFrom, anyAcid, anyFamily, type AcidFamily } from './acids'
import { CHAIN, ORGANELLE } from './balance'
import { CELL_LOOKS, randomLayout, type CellBody } from './cell'
import { MOST_CELLS } from './cellShape'
import { MOLECULE_TABLE } from './moleculeTable'
import { moleculeOf, stageOf, type Stage } from './molecules'
import { createOrganelle, ORGANELLE_LOOKS, type Organelle } from './organelles'
import { bodyFor, createOrganism, familyOf, FAMILIES, type Family } from './organism'
import { newPath } from './path'
import type { Random } from './random'
import { VERSION, type Save } from './save'
import { FIRST_ATOMS } from './world'

/** The order of the stages, as on the ladder. */
const STAGES = ['atom', 'molecule', 'aminoAcid', 'organelle', 'cell', 'organism'] as const
const GLYCINE = 'NH₂CH₂COOH'

const range = (length: number): number[] => Array.from({ length }, (_, i) => i)

/**
 * Every form a creature can have at a stage, ready to live. What is not part of the form is random.
 * Source: discovering/03_MECHANICS.md → The secret door.
 */
export function choicesOf(level: number, random: Random, now: number): Save[] {
  const creature = (parts: Partial<Save>): Save => ({
    version: VERSION,
    savedAt: now,
    time: 0,
    formula: GLYCINE,
    energy: 0,
    hasTried: true,
    defence: 0,
    discovered: [],
    chain: [],
    organelles: [],
    acids: [],
    molecules: [],
    visitors: [],
    spaceLevel: 0,
    cell: null,
    strangers: [],
    organism: null,
    path: newPath(),
    ...parts,
  })
  const ofStage = (stage: Stage): Save[] =>
    Object.keys(MOLECULE_TABLE)
      .filter((formula) => moleculeOf(formula).stable && stageOf(moleculeOf(formula)) === stage)
      .map((formula) => creature({ formula, discovered: [formula] }))

  switch (STAGES[level]) {
    case 'molecule':
      return ofStage('molecule')
    case 'aminoAcid':
      // Alone, in a pair with each kind, and one more amino acid before the protein folds.
      return [
        ...ofStage('aminoAcid'),
        ...ACIDS.map((name) => creature({ chain: [name] })),
        creature({ chain: range(CHAIN.length - 2).map(() => anyAcid(random)) }),
      ]
    case 'organelle':
      return ACID_FAMILIES.flatMap((family) =>
        range(ORGANELLE_LOOKS).map((look) => creature({ organelles: [organelleOf(family, look, random)] })),
      )
    case 'cell':
      return range(CELL_LOOKS).map((look) =>
        creature({
          organelles: threeOf(random),
          cell: { look, layout: randomLayout(random), copy: 0, others: [] },
        }),
      )
    case 'organism':
      return Object.values(FAMILIES)
        .flat()
        .map((family) => organismOf(family, random, creature))
    default:
      return FIRST_ATOMS.map((formula) => creature({ formula }))
  }
}

function organismOf(family: Family, random: Random, creature: (parts: Partial<Save>) => Save): Save {
  const organelles = threeOf(random)
  const { look, layout, hasGuest } = bodyFor(family, random)
  const others = range(MOST_CELLS - 1).map((i): CellBody => {
    const isGuest = hasGuest && i === 0
    return isGuest ? { look, organelles: threeOf(random), isGuest } : { look, organelles: [...organelles] }
  })
  const cell = { look, layout, copy: 0, others }
  return creature({
    organelles,
    cell,
    organism: { ...createOrganism(familyOf(cell, random), random), family },
  })
}

/** Most of its protein is one family: this one decides the kind. */
function organelleOf(family: AcidFamily, look: number, random: Random): Organelle {
  const chain = range(CHAIN.length).map((i) => (i % 3 === 2 ? anyAcid(random) : acidFrom(family, random)))
  return { ...createOrganelle(chain, random), look }
}

const threeOf = (random: Random): Organelle[] =>
  range(ORGANELLE.most).map(() =>
    organelleOf(anyFamily(random), Math.floor(random() * ORGANELLE_LOOKS), random),
  )
