import type { Lost } from '../rules/strangers'
const capital = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1)

const span = (hours: number): string => {
  const [count, name] = hours < 24 ? [Math.floor(hours), 'hour'] : [Math.floor(hours / 24), 'day']
  return `${count} ${name}${count > 1 ? 's' : ''}`
}

/** Every text the player can read. The game speaks English. */
export const texts = {
  energy: 'Energy',
  income: (perSecond: number) => `+${Number(perSecond.toFixed(2))} per second`,
  gained: (energy: number) => `+${energy}`,
  chance: (chance: number) => `Chance ${Math.round(chance * 100)}%`,
  joinPlan: (from: string, to: string, price: number) => `${from} → ${to} · ${price} energy`,
  placePlan: (kind: string, out: string, price: number) =>
    `${kind} will take the place of ${out} · ${price} energy`,
  latched: (kind: string) => `+${kind} ?`,
  left: 'flew away…',
  failed: (returned: number) => `it let go · ${returned} back`,
  held: (formula: string) => `It holds! ${formula}`,
  noPlace: (kind: string) => `no place for ${kind} now`,
  full: 'an amino acid does not take atoms',

  acidPlan: (price: number) => `joins your chain · ${price} energy`,
  acidPoor: (energy: number) => `needs at least ${energy} energy`,
  pushed: (name: string) => `${name} pushed you away`,
  knockedOut: (name: string, kind: string) => `${name} knocked out ${kind}`,
  peptideBond: 'A peptide bond',
  acidJoined: (name: string, length: number, all: number) =>
    `${name} joined your chain · ${length} of ${all}`,
  proteinReady: ['Protein', 'Ten amino acids hold together'],

  proteinOf: (length: number) => `protein × ${length}`,
  proteinPlan: (count: number, price: number) =>
    `${count} amino ${count === 1 ? 'acid' : 'acids'} at once · ${price} energy`,
  proteinJoined: (count: number, length: number, all: number) =>
    `+${count} amino ${count === 1 ? 'acid' : 'acids'} · ${length} of ${all}`,
  proteinTitle: 'A protein joined you',
  organellePlan: (price: number) => `a whole organelle · ${price} energy`,
  organelleJoined: (name: string) => `${name} joined you`,
  organelleCount: (gives: string, count: number, all: number) => `${gives} · organelles ${count} of ${all}`,
  /** Why something does not join. */
  noFit: {
    notYet: 'not yet: grow a little more',
    sameKind: 'two of a kind do not fit',
    full: 'no more room for it',
  },
  /** Something new formed in the space around the player. */
  formed: (name: string) => `${name} formed`,
  spaceGrew: [
    ['', ''],
    ['The space grows up', 'Atoms around you join into molecules'],
    ['The space grows up', 'Amino acids form around you, atom by atom'],
    ['The space grows up', 'Proteins form around you'],
    ['The space grows up', 'Organelles swim around you now'],
    ['Another cell', 'It is big and slow, and it can take you in for a while'],
  ],

  foodPlan: (material: string, price: number) => `+${material} for your copy · ${price} energy`,
  foodPoor: (energy: number) => `needs ${energy} energy`,
  ate: (material: string) => `+${material}`,
  strength: (strength: number) => `strength ${strength}`,
  refused: 'not let in',
  fedPlan: (energy: number) => `+${energy} energy · a try is free`,
  fed: (energy: number, isLoved: boolean) =>
    energy === 0 ? 'full of energy' : `+${energy}${isLoved ? ' · it loves this' : ''}`,
  prey: {
    own: 'A cell of your colour',
    other: 'A cell of another colour',
    gives: 'gives you energy',
    takes: 'takes some of your energy',
    flees: 'It swims away from you. Steer at it to catch it',
    ate: 'You ate a cell of your colour',
    ateOther: 'You ate a cell of another colour',
    full: 'You were full of energy already',
  },
  copyReady: ['Everything for a copy', 'It begins to divide'],
  stranger: 'Another cell',
  caught: 'you are inside another cell',
  released: 'The other cell let you go',
  releasedNote: (energy: number, lost: Lost) =>
    lost === 'cell'
      ? 'It kept one of your cells. Your material is still here'
      : `−${energy} energy${lost === 'acid' ? ' and one amino acid' : lost === 'material' ? ' and a little material' : ''}`,
  cellCount: (count: number) => ['Cell', 'Two cells', 'Three cells', 'Four cells'][count - 1] ?? 'Cells',
  divided: 'They live as one, and each collects for its copy',
  allCells: 'Everything for an organism is here',
  cellJoined: 'Another cell joined you',

  organelleBorn: (gives: string, acid: string) => `most ${acid} · ${gives}`,

  hooked: (name: string) => `you hold on to ${name}`,
  parted: {
    gave: (name: string, kind: string) => `${capital(name)} gave you ${kind}`,
    fellApart: (name: string) => `${capital(name)} fell apart into atoms`,
    swamOn: (name: string) => `${capital(name)} swam on`,
  },
  moreDefence: (defence: number) => `Defence +1 · now ${defence}`,
  absorbed: (name: string) => `You absorbed ${name}`,
  absorbedNote: (atoms: number, energy: number) =>
    `+${atoms} ${atoms === 1 ? 'atom' : 'atoms'} · +${energy} energy`,
  defence: (defence: number) => `defence ${defence}`,

  discovered: (name: string) => `Discovered: ${name}`,
  joinedYou: (kind: string) => `${kind} joined you`,
  placeTaken: (kind: string, out: string) => `${kind} took the place of ${out.toLowerCase()}`,
  nowYouAre: (name: string, formula: string) => `Now you are ${name}, ${formula}`,
  /** The big words and the small words under them. */
  newStage: {
    atom: ['Atom', ''],
    molecule: ['Molecule', 'You are not alone any more'],
    aminoAcid: ['Amino acid', 'The first brick of life'],
    organelle: ['Organelle', 'Ten amino acids work as one'],
    cell: ['Cell', 'Three organelles live in one body'],
    organism: ['Organism', 'Four cells became one life'],
  },

  spark: (energy: number) => `+${energy} spark`,

  stagesLabel: 'Stages of life',
  stages: ['Atom', 'Molecule', 'Amino acid', 'Organelle', 'Cell', 'Organism'],
  atoms: { H: 'Hydrogen', O: 'Oxygen', C: 'Carbon', N: 'Nitrogen' },
  aminoAcids: { glycine: 'glycine', alanine: 'alanine', serine: 'serine', valine: 'valine' },
  organelles: {
    mitochondrion: { name: 'Mitochondrion', gives: '+0.2 energy per second' },
    vacuole: { name: 'Vacuole', gives: '10% more room for energy' },
    ribosome: { name: 'Ribosome', gives: '+4% to every chance' },
    chloroplast: { name: 'Chloroplast', gives: '20% more from golden sparks' },
  },
  cellNote: (have: number, need: number) => `for a cell: ${have} of ${need} amino acids`,
  cellReady: 'three organelles · a cell is being born',
  copyNote: (have: string, need: number) => `for copies: ${have} of ${need} amino acids`,
  copyDone: 'dividing now',
  allCellsNote: 'an organism is being born',
  colourOf: (organelle: string) => `colour of the ${organelle.toLowerCase()}`,
  loves: (atom: string, acid: string) => `loves ${atom.toLowerCase()} and ${acid}`,
  lovesNote: 'Food of its colour gives twice as much energy',
  openJournal: 'Name · journal',
  families: {
    bean: 'Bean',
    flower: 'Flower',
    cloud: 'Cloud',
    mushroom: 'Mushroom',
    drop: 'Drop',
    clover: 'Clover',
    caterpillar: 'Caterpillar',
    sprout: 'Sprout',
    sphere: 'Sphere of life',
    pear: 'Pear',
    pumpkin: 'Pumpkin',
    ringlet: 'Ringlet',
    jellyfish: 'Jellyfish',
    dandelion: 'Dandelion',
    slipper: 'Slipper',
    starlet: 'Starlet',
  },
  cellSlots: (have: number, need: number, organelles: number) =>
    `Material for a cell: ${have} of ${need} amino acids, ${organelles} of 3 organelles`,
  /** The three ways to collect a cell. */
  ways: {
    atom: 'atom +0.1',
    acid: 'amino acid +1',
    protein: 'protein +2 or more',
    organelle: 'organelle +10',
  },
  peptide: (length: number) => `Peptide × ${length}`,
  protein: 'Protein',
  nearest: (name: string, goal: string) => `${name} · nearest: ${goal}`,
  collected: (atom: string, have: number, need: number) => `${atom} ${have} of ${need}`,

  /** The first minute of a new player. */
  intro: {
    alone: ['The universe is empty', 'You are one atom'],
    way: ['Build the most enduring life in the universe', 'The way is long and calm'],
    swim: ['Hold the mouse', 'Swim to the other atom'],
  },
  /** Said one after another, after the first join. */
  firstTips: [
    ['Space stops the world', 'Point at an atom to see its price and chance'],
    ['Energy decides', 'More energy means a better chance. Catch golden sparks'],
    ['Not every atom stays', 'If it lets go, half of the energy comes back'],
  ],

  soundIs: { on: 'Sound on', off: 'Sound off' },
  music: {
    button: (name: string) => `Music: ${name}. Change it`,
    names: { space: 'Space', sea: 'Sea', garden: 'Quiet garden', off: 'No music' },
  },
  fullScreen: 'Full screen',
  leaveFullScreen: 'Leave full screen',
  steeringHint: 'Hold the mouse to swim · space to pause',
  paused: 'Paused · point at an atom to see its chance · space to continue',

  /** The card of the atom under the cursor. */
  card: {
    gives: {
      H: 'Gives +1% to every chance',
      O: 'Gives +0.15 energy per second',
      C: 'Gives 200 more room for energy',
      N: 'Every amino acid needs one',
    },
    inPair: 'It is in a pair now: wait until they part',
    hopeless: 'Less than 60% of the price: almost no chance',
    first: 'The first try always holds',
    acid: {
      title: 'Amino acid',
      gives: (organelle: string) => `If your chain has the most of it, it becomes a ${organelle}`,
      notYet: 'It pushes you away until you are an amino acid too',
      full: 'Your chain is complete',
      done: 'Your three organelles become a cell',
    },
    molecule: {
      power: (its: number, yours: number) => `Its energy ${its} · yours ${yours}`,
      meeting: 'You hold on to each other: energy comes, defence +1',
      absorb: 'If the bonds match, its atoms become yours',
      full: 'An amino acid takes only other amino acids',
    },
    food: {
      full: 'You have everything for a copy',
      loved: 'Your organism loves it: up to twice as much',
      how: 'Swim to it: the membrane lets in only a part',
      own: 'Your cell knows it: a better chance',
    },
    stranger: {
      note: 'Big and slow: you can swim away',
      takes: 'It can take you in for a few seconds and keep a little energy',
    },
    visitor: {
      protein: 'The longer it is, the smaller the chance',
      organelle: 'It rarely fits another organelle',
    },
    organelle: {
      always: 'Gives +0.5 energy per second',
      from: (acid: string) => `Most of its chain is ${acid}`,
    },
    halfBack: 'If it lets go, half of the energy comes back',
  },

  help: {
    name: 'Help',
    title: 'How life grows here',
    keys: [
      ['Space', 'pause'],
      ['M', 'music'],
      ['S', 'sound'],
      ['F', 'full screen'],
      ['Z', 'your creatures'],
      ['D', 'journal'],
      ['H', 'help'],
    ],
    rules: [
      'Hold the mouse to swim. Let go to drift.',
      'Golden sparks from the left give energy.',
      'Swim into an atom to join it. More energy means a better chance.',
      'If it lets go, half of the energy comes back.',
      'A new atom can take the place of an old one. You can never get stuck.',
      'A molecule can hold you for a while. It gives energy and defence.',
      'Become an amino acid, then join ten of them into a chain.',
      'If you do nothing, your creature still grows by itself, only slower.',
      'The space grows up with you: atoms join into molecules, and these into amino acids and proteins.',
      'A full chain folds into an organelle. Its most common amino acid decides what it gives.',
      'Three organelles become a cell. What touches the membrane is let in or swims away: the bigger it is, the more rarely. The cell knows the amino acids of its own organelles better. It makes a copy of itself from all this.',
      'Another cell can take you in for a while and keep a little energy. It never takes an organelle.',
      'With enough material each cell divides: one, two, four. With two or three cells another one may join you, or, rarely, keep one of yours.',
      'Four cells become one organism. Its colour comes from its organelles. How the cells stood, and whether another cell joined, decides its form.',
      'An organism makes energy from everything it eats. It loves the atom and the amino acid of its colour: they give twice as much.',
      'Cells swim away from an organism. Steer at one to catch it. A cell of your colour gives energy, a cell of another colour takes some.',
      'Energy grows while you are away. After a night the creature slowly grows too.',
    ],
    back: 'Back to the water',
  },
  creatures: {
    name: 'Your creatures',
    hasNews: 'Your creatures: something new',
    title: 'Your creatures',
    all: 'All creatures',
    inWater: 'playing now',
    goOn: 'Play on',
    newGame: 'New game',
    newGameNote: 'begin from one atom',
    rename: 'Name',
    energy: (energy: number) => `${energy} energy`,
    asleep:
      'In anabiosis life almost stops. It spends about 1% of its energy a day, and at a half nothing more. It never dies.',
    wake: 'Wake up and play',
    organelles: (count: number) => `${count} organelles`,
    since: (hours: number) => (hours < 1 ? 'fell asleep just now' : `asleep for ${span(hours)}`),
    waited: (hours: number) => (hours < 1 ? 'waits since a moment ago' : `waits for ${span(hours)}`),
    still: 'life stands still',
    sleeps: (name: string) => `${capital(name)} will fall asleep`,
    waits: (name: string) => `${capital(name)} will wait here`,
    sleepsNote:
      'In anabiosis it spends about 1% of its energy a day and never dies. You can come back at any time.',
    waitsNote: 'Nothing is lost. You can come back at any time.',
    begin: 'Begin a new game',
    play: (name: string) => `Play ${name}`,
    stay: (name: string) => `Stay with ${name}`,
    fellAsleep: (name: string) => `${capital(name)} fell asleep`,
    fellAsleepNote: 'Look for it among your creatures',
    wokeUp: (name: string) => `${capital(name)} woke up`,
    spent: (energy: number) => `−${energy} energy in its sleep`,
    asBefore: 'Everything is as it was',
  },
  journal: {
    name: 'Journal',
    empty: 'Nothing has happened yet. Everything is ahead',
    molecules: (found: number) => `Discovered molecules · ${found}`,
    day: (at: number, now: number) =>
      new Date(at).toDateString() === new Date(now).toDateString()
        ? 'today'
        : new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
  },
  startAgain: {
    whole: 'This organism falls asleep. You find it among your creatures and can wake it up at any time.',
    name: 'Start again',
    question: 'Start again from one atom?',
    warning: 'Your molecule, energy and journal will be gone for good.',
    keep: 'Keep playing',
  },
  welcomeBack: 'While you were away',
  away: {
    time: (hours: number) => `${span(hours)} in the water`,
    before: 'You left it like this',
    joined: (name: string) => `${name.toLowerCase()} joined`,
    skip: 'Skip',
  },
  grownAway: (energy: number) => `+${energy} energy`,
  ateAway: (material: string) => `+${material} amino acids for your copy`,
  joinedAway: (atoms: number, acids: number, now: string) => {
    const count = (many: number, name: string): string =>
      many ? `${many} ${name}${many > 1 ? 's' : ''}` : ''
    const all = [count(atoms, 'atom'), count(acids, 'amino acid')].filter(Boolean).join(', ')
    return `${all} joined · ${now}`
  },
  chainPart: (length: number, all: number) => `${length} of ${all}`,
  notSaved: 'Progress is not saved here',
  notSavedWhy: 'This browser window does not keep data',

  cannotStart: 'COOH could not start here. Please try a recent version of Chrome, Edge, Firefox or Safari.',
} as const
