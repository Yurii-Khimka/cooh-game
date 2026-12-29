import type { Lost } from '../rules/strangers'
const capital = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1)

const span = (hours: number): string => {
  const [count, name] = hours < 24 ? [Math.floor(hours), 'hour'] : [Math.floor(hours / 24), 'day']
  return `${count} ${name}${count > 1 ? 's' : ''}`
}

/** Every text the player can read. The game speaks English. */
/** 4:59 */
const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export const texts = {
  energy: 'Energy',
  income: (perSecond: number) => `+${Number(perSecond.toFixed(2))} per second`,
  life: (perSecond: string) => `life −${perSecond}`,
  gained: (energy: number) => `+${energy}`,
  chance: (chance: number) => `Chance ${Math.round(chance * 100)}%`,
  joinPlan: (from: string, to: string, price: number) => `${from} → ${to} · costs ${price} energy`,
  placePlan: (kind: string, out: string, price: number) =>
    `${kind} will take the place of ${out} · costs ${price} energy`,
  latched: (kind: string) => `+${kind} ?`,
  left: 'flew away…',
  failed: (returned: number) => `it let go · ${returned} back`,
  held: (formula: string) => `It holds! ${formula}`,
  noPlace: (kind: string) => `no place for ${kind} now`,
  full: 'an amino acid does not take atoms',

  acidPlan: (price: number) => `joins your chain · costs ${price} energy`,
  acidPoor: (energy: number) => `needs at least ${energy} energy`,
  pushed: (name: string) => `${name} pushed you away`,
  knockedOut: (name: string, kind: string) => `${name} knocked out ${kind}`,
  peptideBond: 'A peptide bond',
  acidJoined: (name: string, length: number, all: number) =>
    `${name} joined your chain · ${length} of ${all}`,
  proteinReady: ['Protein', 'Ten amino acids hold together'],

  proteinOf: (length: number) => `protein × ${length}`,
  proteinPlan: (count: number, price: number) =>
    `${count} amino ${count === 1 ? 'acid' : 'acids'} at once · costs ${price} energy`,
  proteinJoined: (count: number, length: number, all: number) =>
    `+${count} amino ${count === 1 ? 'acid' : 'acids'} · ${length} of ${all}`,
  proteinTitle: 'A protein joined you',
  organellePlan: (price: number) => `a whole organelle · costs ${price} energy`,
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

  foodPlan: (material: string, price: number) => `+${material} for your copy · costs ${price} energy`,
  foodPoor: (energy: number) => `needs ${energy} energy`,
  ate: (material: string) => `+${material}`,
  strength: (strength: number) => `strength ${strength}`,
  refused: 'not let in',
  fedPlan: (energy: number, price: number) => `+${energy} energy · costs ${price}`,
  fed: (energy: number, isLoved: boolean) =>
    energy === 0 ? 'full of energy' : `+${energy}${isLoved ? ' · it loves this' : ''}`,
  /** How many in a row: N 6 of 10. */
  fedUnloved: (energy: number, atom: string, row: number, most: number) =>
    `+${energy} · ${atom} ${Math.min(row, most)} of ${most}`,
  unwell: (atom: string, energy: number) => `too much ${atom.toLowerCase()} · −${energy} energy`,
  prey: {
    own: 'A cell of your colour',
    other: 'A cell of another colour',
    more: (count: number, isOwn: boolean) => `${count} cells of ${isOwn ? 'your' : 'another'} colour`,
    gives: (count: number) => (count > 1 ? 'give you energy' : 'gives you energy'),
    takes: (count: number) => (count > 1 ? 'take some of your energy' : 'takes some of your energy'),
    flees: 'It swims away from you. Steer at it to catch it',
    group: 'The more cells, the harder to take them in',
    escaped: 'got away',
    ate: 'You took it in, and it gave you energy',
    ateOther: 'You took in another colour',
    full: 'You were full of energy already',
  },
  copyReady: ['Everything for a copy', 'It begins to divide'],
  stranger: 'Another cell',
  evolution: {
    /** Four signs in the card: what the mutations gave. The words are seen under the mouse. */
    names: { collect: 'Speed', recover: 'Recovery', hold: 'Store', keep: 'Protection' },
    about: {
      collect: 'It collects more energy from everything.',
      recover: 'It rests faster after a mutation, so the next one comes sooner.',
      hold: 'More energy fits in. A fuller store is stronger against guests.',
      keep: 'It loses less energy in fights, to cells of another colour and in anabiosis.',
    },
    gain: (name: string, part: number) => `${name} +${part}%`,
    eat: (atom: string) => `Eat ${atom.toLowerCase()} for it.`,
    /** Another creature pulls the next mutation to the way of its colour. */
    pullsTo: (name: string) => `pulls to ${name}`,
    winPulls: (name: string) => `A win pulls to ${name}`,
    /** How soon the next mutation may come. */
    next: 'Next mutation',
    whenNow: (chance: number) => `${chance}% every hour`,
    whenPoor: (price: number) => `from ${price} energy`,
    pulls: (names: readonly string[]) => `Feeds ${names.join(' and ')}`,
    spent: (energy: number) => ` · −${energy} energy`,
    marks: {
      feelers: 'Feelers',
      cilia: 'Cilia',
      tendrils: 'Long tendrils',
      breath: 'Bubbles of breath',
      veins: 'Threads of light',
      beads: 'A golden necklace',
      lamp: 'An inner light',
      buds: 'Golden bubbles',
      shell: 'A clear shell',
      cloud: 'A cloud of grains',
    },
    first: (mark: string) => `New: ${mark.charAt(0).toLowerCase()}${mark.slice(1)}`,
    more: (mark: string) => `${mark}: more of it`,
    gives: {
      collect: (part: string) => `It collects energy ${part} faster`,
      recover: (part: string) => `It is ready for the next mutation ${part} faster`,
      hold: (part: string) => `It holds ${part} more energy`,
      keep: (part: string) => `It keeps its energy ${part} better`,
    },
  },
  guest: {
    name: 'Another organism',
    own: 'An organism of your colour',
    /** From the weakest to the strongest glow. */
    strength: (chance: number) =>
      chance > 0.6 ? 'it is weaker than you' : chance < 0.4 ? 'it is stronger than you' : 'as strong as you',
    peace: 'it came in peace, for a little light',
    takesLight: 'It takes half of the light',
    rival: 'Swim at it to try your strength, or let it swim on',
    comes: 'It is slower than you: swim away or go to meet it',
    push: 'Swim at it to push it away',
    again: 'Swim at it to try again',
    rests: 'Rest a little before you try again',
    leaves: 'It swims away',
    holds: 'who has more energy?',
    gave: 'You held your place',
    gaveNote: (energy: number) =>
      energy > 0 ? `The other organism left you ${energy} energy` : 'You are full of energy already',
    took: 'It was stronger',
    tookNote: (energy: number) => `−${energy} energy. It stays for a while and takes half of the light`,
    pushed: 'You pushed it away',
    left: 'It swam on',
    leftNote: 'All the light is yours again',
    shared: 'half of the light',
    stakes: (gives: number, takes: number) =>
      `win ~${Math.round(gives / 100) * 100} · lose ~${Math.round(takes / 100) * 100}`,
    tooWeak: (energy: number) => `a fight needs ${energy} energy`,
    costs: (energy: number) => ` · costs ${energy} energy`,
  },
  traveller: {
    names: {
      acid: 'An amino acid',
      protein: 'A protein',
      organelle: 'An organelle',
      cells: 'A cell',
      organism: 'An organism',
    },
    cells: (count: number) => `${count} cells together`,
    note: 'It comes from far away and swims on',
    fights: 'The two try who is stronger. One will stay',
  },
  caught: (isOrganism: boolean) => `you are inside ${isOrganism ? 'an organism' : 'another cell'}`,
  released: (isOrganism: boolean) => `The ${isOrganism ? 'organism' : 'other cell'} let you go`,
  releasedNote: (energy: number, lost: Lost) =>
    lost === 'cell'
      ? 'It kept one of your cells. Your material is still here'
      : `−${energy} energy${lost === 'acid' ? ' and one amino acid' : lost === 'material' ? ' and a little material' : ''}`,
  cellCount: (count: number) => ['Cell', 'Two cells', 'Three cells', 'Four cells'][count - 1] ?? 'Cells',
  divided: 'They live as one, and each collects for its copy',
  allCells: 'Everything for an organism is here',
  cellJoined: 'Another cell joined you',

  organelleBorn: (gives: string, acid: string | null) =>
    `${acid ? `mostly the ${acid} family` : 'green and very rare: it eats everything'} · ${gives}`,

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
  aminoAcids: {
    glycine: 'glycine',
    asparticAcid: 'aspartic acid',
    glutamicAcid: 'glutamic acid',
    glutamine: 'glutamine',
    proline: 'proline',
    alanine: 'alanine',
    lysine: 'lysine',
    arginine: 'arginine',
    histidine: 'histidine',
    serine: 'serine',
    threonine: 'threonine',
    asparagine: 'asparagine',
    tyrosine: 'tyrosine',
    valine: 'valine',
    leucine: 'leucine',
    isoleucine: 'isoleucine',
    phenylalanine: 'phenylalanine',
    tryptophan: 'tryptophan',
  },
  organelles: {
    mitochondrion: { name: 'Mitochondrion', gives: '+0.2 energy per second' },
    vacuole: { name: 'Vacuole', gives: '10% more room for energy' },
    ribosome: { name: 'Ribosome', gives: '+4% to every chance' },
    droplet: { name: 'Fat droplet', gives: '20% more from golden sparks' },
    chloroplast: { name: 'Chloroplast', gives: '20% more from golden sparks' },
  },
  cellNote: (have: number, need: number) => `for a cell: ${have} of ${need} amino acids`,
  cellReady: 'three organelles · a cell is being born',
  copyNote: (have: string, need: number) => `for copies: ${have} of ${need} amino acids`,
  copyDone: 'dividing now',
  allCellsNote: 'an organism is being born',
  colourOf: (organelle: string) => `colour of the ${organelle.toLowerCase()}`,
  loves: (atom: string, acid: string, unloved: string) =>
    `loves ${atom.toLowerCase()} and the ${acid} family, not ${unloved.toLowerCase()}`,
  lovesNote: 'Food of its colour gives twice as much energy',
  lovesAll: 'is green and very rare: it eats everything',
  lovesAllNote: 'All food and all cells give it energy, but nothing gives twice as much',
  /** Offered once, when the organism is born. */
  nameIt: (name: string) => `Its name is ${name}`,
  nameItNote: 'Press here to give it your own',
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
    waterBear: 'Water bear',
    wheel: 'Wheel',
    trumpet: 'Trumpet',
    bells: 'Bells',
    spiral: 'Spiral thread',
    diatom: 'Diatom',
    crystal: 'Crystal',
    wanderer: 'Wanderer',
    aurora: 'Aurora',
    lantern: 'Lantern',
    lotus: 'Lotus',
    galaxy: 'Galaxy',
    knot: 'Knot',
    shell: 'Shell',
    veil: 'Veil',
    coral: 'Coral',
  },
  rare: {
    title: 'Very rare',
    found: (count: number, all: number) => `${count} of ${all} found`,
    note: 'They come very seldom. Luck can bring any of them; a clue helps with one.',
    unknown: 'Not found yet',
    word: 'very rare',
    born: (family: string) => `${family}: a very rare organism`,
    /** What the player sees of the favourite way of each form: rules/path.ts. No numbers. */
    clues: {
      waterBear: 'Who sleeps deeply lives long',
      wheel: 'The light swims into its hands',
      trumpet: 'It eats what it loves',
      bells: 'What sways does not break',
      spiral: 'They stood in one row',
      diatom: 'A pattern of everything around',
      crystal: 'Ten equal sides',
      wanderer: 'Always on the way',
      aurora: 'One colour remembers all the others',
      lantern: 'Who has seen much gives light',
      lotus: 'It opens when there is strength enough',
      galaxy: 'Strangers become its own',
      knot: 'The end holds on to the beginning',
      shell: 'Step by step, all of them in one circle',
      veil: 'Quiet water carries far',
      coral: 'Much food, many branches',
    },
  },
  cellSlots: (have: number, need: number, organelles: number) =>
    `Material for a cell: ${have} of ${need} amino acids, ${organelles} of 3 organelles`,
  /** The three ways to collect a cell. */
  /** The atoms that the organelles love. */
  eatsAll: 'eats every atom',
  eats: (atoms: readonly string[]) => `eats ${atoms.map((atom) => atom.toLowerCase()).join(', ')}`,
  /** H 5 · O 2 */
  took: (energy: number, atoms: string) => (energy === 0 ? 'full of energy' : `+${energy} · took ${atoms}`),
  notEaten: 'your organelle does not eat it',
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
    ['Not every atom stays', 'If it lets go, a part of the energy comes back'],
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
    graze: {
      atom: (energy: number) => `Your organelle eats it: +${energy} energy`,
      apart: (atoms: string, energy: number) => `Your organelle may take ${atoms}: +${energy} energy`,
      out: (atoms: string) => `It throws out ${atoms}`,
    },
    food: {
      full: 'You have everything for a copy',
      loved: 'Your organism loves it: up to twice as much',
      how: 'Swim to it: the membrane lets in only a part',
      own: 'Your cell loves it: a better chance',
      notUsed: (body: string) => `Your ${body} does not use it`,
      out: (atoms: string) => `It throws out ${atoms}`,
      unloved: (row: number, most: number) => `Hard for your organism: ${row} of ${most} in a row`,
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
      from: (acid: string) => `Most of its chain is the ${acid} family`,
      green: 'Very rare: it comes only by luck and eats every atom',
    },
    halfBack: 'If it lets go, a part of the energy comes back',
  },

  help: {
    name: 'Help',
    title: 'How life grows',
    keys: [
      ['Space', 'pause'],
      ['M', 'music'],
      ['S', 'sound'],
      ['F', 'full screen'],
      ['Z', 'your creatures'],
      ['D', 'journal'],
      ['H', 'help'],
    ],
    /** The last page, after the stages. */
    evolution: 'Evolution',
    /** Three for each stage and for evolution; the pictures are in hud/helpScenes.ts. */
    stages: [
      [
        ['Lead it', 'Hold the mouse to swim. Let go to drift.'],
        ['Catch golden sparks', 'They give energy. More energy means a better chance.'],
        ['Touch an atom', 'It joins you. If it lets go, a part of the energy comes back.'],
      ],
      [
        ['You never get stuck', 'A new atom can take the place of an old one.'],
        ['Hold on to others', 'A molecule can hold you for a while. It makes you stronger.'],
        ['Collect an amino acid', 'The card on the right shows which atoms you still need.'],
      ],
      [
        ['Build a chain', 'Ten amino acids make one. Fill your energy before each try.'],
        ['Take a whole protein', 'It brings several at once, but it holds more rarely.'],
        [
          'It folds by itself',
          'A full chain becomes an organelle. The most common family decides which one.',
        ],
      ],
      [
        [
          'Four kinds',
          'Each has the colour of the atom it loves, and throws out one that it does not use. A green one is very rare and eats everything.',
        ],
        ['Meet another one', 'A whole organelle in the water can join you. It is rare.'],
        ['Three make a cell', 'They come together in one body.'],
      ],
      [
        [
          'The membrane chooses',
          'Small things come in easily, big ones more rarely. What the cell does not use flies away.',
        ],
        ['It divides', 'With enough material one becomes two, and two become four.'],
        ['Other cells', 'One can take you in for a while. Later it may join you, or keep one of yours.'],
      ],
      [
        [
          'It loves its colour',
          'Food of its colour gives twice as much energy. One atom it does not use: ten of them in a row take energy away.',
        ],
        [
          'Catch a cell',
          'It flees, so steer right at it, and it can still get away. Your colour gives energy. Another takes some, but pulls more to its mutation.',
        ],
        ['Let it sleep', 'Begin a new life at any time. The old one waits in its shell and never dies.'],
      ],
      [
        [
          'It mutates by itself',
          'It needs energy and luck: the more energy, the better the chance, also while you are away. Life itself takes energy all the time.',
        ],
        [
          'Food turns the luck',
          'Each atom pulls the next mutation its way. Point at the signs in the card to see how far.',
        ],
        [
          'Guests come for light',
          'More energy, better chance. Point right at it to fight: you can win or lose a lot. A win pulls to the mutation of its colour.',
        ],
      ],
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
  /** Behind the secret code. */
  door: {
    title: 'Choose a creature',
    others: 'Show others',
    pair: (first: string, second: string) => `${first} + ${second}`,
    note: 'Your present creature turns into it, and the game goes on.',
    born: (name: string) => `You are ${name} now`,
    bornNote: 'You opened the secret door',
    full: 'Energy stays full',
    help: 'Everything joins you more easily',
    /** Chance × 3 · 4:59 */
    helpLeft: (times: number, seconds: number) => `Chance × ${times} · ${clock(seconds)}`,
    fullLeft: (seconds: number) => `Full energy · ${clock(seconds)}`,
    fullNote: 'A secret word helped',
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
    name: 'Start again',
    question: 'Start again from one atom?',
    warning: 'Your creature, energy and journal will be gone for good.',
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
  support: {
    name: 'Support',
    title: 'Support COOH',
    note: 'The game is free. If you like it, you can thank the author. It gives nothing in the game, only our thanks.',
    code: 'QR code with the address',
    network: 'Send only USDT, and only in the TRON network (TRC-20). A transfer cannot be taken back.',
    copy: 'Copy the address',
    copied: 'Copied',
    marked: 'Press Ctrl+C or ⌘C',
    close: 'Back',
  },
  feedback: {
    name: 'Feedback',
    ask: 'How do you like it here?',
    askNote: 'Press here to tell the author',
    question: 'What did you like, and what not?',
    hint: 'A few words are enough. Nobody sees who wrote them.',
    send: 'Send',
    later: 'Not now',
    wait: 'One moment…',
    thanks: 'Thank you!',
    thanksNote: 'The author reads every letter.',
    failed: 'It was not sent',
    failedNote: 'Your words are still here. Try again when you are online.',
    close: 'Back',
  },
  account: {
    closed: 'Sign in',
    open: 'Account',
    title: 'Take your creatures everywhere',
    note: 'Sign in with Google, and your creatures are safe and come to every computer. Google gives the game only your name, picture and email address. Without it everything stays in this browser.',
    google: 'Sign in with Google',
    later: 'Not now',
    wait: 'One moment…',
    failed: 'It did not work',
    failedNote: 'Look if the browser stopped the window of Google, and if you are online. Then try again.',
    here: 'Your creatures are in your account',
    hereNote: (email: string) =>
      `${email}. After you sign out they stay in the account, and this browser begins with a new atom.`,
    lost: 'The account cannot be reached now',
    lostNote: 'Play on: everything is kept in this browser and goes to the account later.',
    again: 'Sign in again',
    goOn: 'Back',
    signOut: 'Sign out',
    notOut: 'You are still signed in',
    notOutNote: 'The newest changes are not in the account yet. Try again when you are online.',
    welcome: 'You are signed in',
    welcomeNote: 'Your creatures come to every computer now',
    out: 'You are signed out',
    outNote: 'Your creatures wait in your account',
    privacy: 'Privacy Policy',
    erase: 'Delete account',
    eraseQuestion: 'Delete your account for good?',
    eraseWarning:
      'Your name, email address and creatures will be gone from the server. The creatures in this browser stay here. Google may ask you to sign in once more.',
    keep: 'Keep the account',
    notErased: 'The account is not deleted',
    erased: 'Your account is deleted',
    erasedNote: 'Your creatures live only in this browser now',
  },
  notSaved: 'Progress is not saved here',
  notSavedWhy: 'This browser window does not keep data',

  elsewhere: ['The game goes on in another place', 'Click here to play in this one'],
  cannotStart:
    'COOH could not start here. Please try a recent version of Chrome, Edge, Firefox or Safari, and turn on graphics acceleration in its settings.',
} as const
