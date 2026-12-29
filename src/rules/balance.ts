import type { AtomKind } from './atoms'

/** Every energy number of the game. They must match discovering/06_ENERGY_MATH.md. */
export const BALANCE = {
  energyAtStart: 120,
  income: { always: 0.25, perOxygen: 0.15 },
  /** On average a spark gives 40. A rare one gives much more; nothing shows it before the catch. */
  spark: {
    energy: { from: 15, to: 55 },
    rare: { chance: 0.02, energy: { from: 190, to: 380 } },
    first: 8,
    every: { from: 14, to: 26 },
  },
  /** While the game is closed. Source: 06_ENERGY_MATH.md → While the game is closed. */
  away: {
    /** First only energy: a share of the normal income, in seconds of absence. */
    share: 0.5,
    least: 30,
    most: 8 * 3600,
    /** After that so many seconds of absence are worth one second of play. */
    pace: 16,
    /** Energy per second from sparks, as a typical player catches them. */
    sparks: 1,
    /** Seconds of play to find the next one. */
    findAtom: 30,
    findAcid: 90,
  },
  atomPrice: { H: 180, O: 240, N: 420, C: 500 } satisfies Record<AtomKind, number>,
  /** Each atom the player already has makes the next one more expensive. */
  growthPerAtom: 0.22,
  store: { timesDearestAtom: 1.4, perCarbon: 200 },
} as const

/** The chain of amino acids. Source: 06_ENERGY_MATH.md → Balance for v0.1. */
export const CHAIN = {
  /** How far the coil of the player reaches, in pixels: a little more with each amino acid. */
  size: { from: 90, perAcid: 1 },
  /** So many amino acids make a protein. */
  length: 10,
  joinPrice: 3600,
  growthPerAcid: 0.5,
  storeTimesPrice: 1.4,
  incomePerAcid: 0.2,
} as const

/** Organelles. Source: 06_ENERGY_MATH.md → Balance for v0.1 and Organelles. */
export const ORGANELLE = {
  /** So many organelles make a cell. */
  most: 3,
  /** The change from a full chain to an organelle, in seconds. */
  foldSeconds: 5,
  /** Energy per second from each one. */
  income: 0.5,
  /** An atom that an organelle loves gives so many seconds of the usual income: the rarer it is, the more. */
  atomSeconds: { H: 2, O: 3, C: 4.5, N: 11 },
  /** Mostly it eats a loved atom, but not always. */
  atomChance: 0.8,
  /** A usual atom of something that it takes apart: a little energy, in seconds. */
  usualSeconds: 0.5,
  /** What each kind gives on top of that; several of one kind add up. */
  mitochondrion: { income: 0.2 },
  vacuole: { store: 0.1 },
  ribosome: { chance: 0.04 },
  droplet: { spark: 0.2 },
  chloroplast: { spark: 0.2 },
  /** Very rarely a full chain folds into a green one, whatever it is made of: about one cell in seventeen is green. */
  greenChance: 0.02,
  /** It eats every atom, so each gives less: together a quarter more than the one loved atom of the others. */
  greenShare: 1.25 / 4,
} as const

/** Meetings with molecules. Source: 06_ENERGY_MATH.md → Molecules in the water. */
export const MEETING = {
  /** Seconds of play before the first meeting, and between two meetings. */
  rest: { first: 180, from: 300, to: 660 },
  /** The energy of a molecule grows with every second of play. */
  growth: 0.4,
  powerPerDefence: 40,
  absorb: { chance: 0.1, energy: 0.3 },
  /** Energy per second while the two hold each other. */
  hookIncome: 3,
  /** Chances at the parting; otherwise the molecule swims on. */
  gift: 0.3,
  fallApart: 0.2,
} as const

/** Chance and price of a try. `r` is the energy of the player divided by the price. */
/** Nothing gives or costs the same twice: every thing in the water has its own luck, on average 1. */
export const LUCK = { from: 0.6, to: 1.4 } as const

/** Secret codes: for so many seconds the player's own chances are so many times bigger, or the store stays full. */
export const HELP = { seconds: 300, times: 3 } as const

/** The usual size of a molecule (atoms) and of a protein (amino acids): a bigger one costs and gives more. */
export const USUAL = { molecule: 7, protein: 5.5 } as const

export const JOINING = {
  /** Below this r a try is almost hopeless. */
  enoughEnergy: 0.6,
  chance: {
    hopeless: 0.02,
    atEnough: 0.1,
    atFullPrice: 0.4,
    /** For each extra price in the store, up to the most. */
    perExtra: 0.3,
    mostExtra: 0.15,
    perHydrogen: 0.01,
    mostFromHydrogen: 0.15,
    least: 0.005,
    most: 0.7,
  },
  /** Share of the energy that comes back after a failed try: luck decides. */
  returned: { from: 0.3, to: 0.7 },
} as const

/** Growth while the player does not steer. Source: 06_ENERGY_MATH.md → The calm way. */
export const CALM = {
  /** What came by itself stays with this share of the normal chance. */
  share: 0.25,
  /** It begins with this much of the price, or with a full store. */
  enoughEnergy: 1.4,
  /** Seconds between two tries. */
  rest: { from: 60, to: 120 },
  /** Seconds without steering before it begins: nobody takes the energy a player saves for a try. */
  afterSteering: 20,
  /** How things come closer: distance in pixels, pixels per second², pixels per second. */
  reach: 320,
  pull: 15,
  topSpeed: 50,
} as const

/** The space around the player grows up too. Source: 06_ENERGY_MATH.md → The space grows up. */
export const SPACE = {
  /** A chain of this length counts as a protein. */
  proteinFrom: 5,
  /** The most atoms on the screen at each level: simple things become fewer, but never go away. */
  mostAtoms: [6, 6, 6, 5, 5, 5],
  /** A space that is behind the player grows this many times faster. */
  hurry: 2,
  /** This share of the pairs of atoms stays together. */
  pairStays: 0.5,
  /** The chance that something holds after a touch; then seconds until the next try. */
  holds: 0.5,
  afterFailure: 40,
  /** `most`: in the whole space. `step`: seconds between two joins, about as slow as the player. */
  molecule: { most: 6, step: { from: 360, to: 840 }, energy: { from: 150, to: 500 } },
  /** Two ready molecules see each other this far, in pixels. */
  moleculeReach: 260,
  /** An alanine becomes a valine after about so many seconds. */
  valine: 1800,
  /** `keep`: so many amino acids always stay for the player. */
  acid: { most: 3, keep: 2 },
  protein: { most: 2, step: { from: 900, to: 2400 } },
  organelle: { most: 2 },
} as const

/** The big world behind the edge of the screen. Source: 06_ENERGY_MATH.md → The big world. */
export const FAR = {
  /** Seconds between two travellers. For a new player the first one comes later; after a break one comes soon. */
  first: 300,
  back: { from: 15, to: 60 },
  every: { from: 100, to: 260 },
  most: 1,
  /** To an organism two others sometimes come together. If their colours are different, they fight, and the winner stays for so many seconds. */
  duel: { chance: 0.25, stays: { from: 40, to: 80 } },
  /** An organism that a cell touches takes it in: more rarely than another cell does. */
  swallows: 0.15,
  /** Shares of the kinds that are one, two, or three and more levels ahead of the player, and of cells and organisms that are not ahead. */
  ahead: [6, 3, 1],
  equal: 4,
  speed: { from: 20, to: 32 },
  /** After a push it slows down to this speed. */
  topSpeed: 60,
  slowDown: 0.98,
  /** Everybody is a little different. */
  size: { from: 0.8, to: 1.2 },
  /** An amino acid and a protein are as big as in the water; `cellUnit` is the radius of a usual single cell. */
  acidRadius: 58,
  /** An organism from far away has changed fewer times than this. */
  changes: 12,
  proteinScale: 0.5,
  cellUnit: 90,
  /** What the player's level should already have around it comes from far away, on average after so many seconds. */
  arrives: { molecule: 60, acid: 90, protein: 600, organelle: 900 },
  /** After a break things swim in one by one, in seconds. */
  returns: {
    molecule: { from: 1, to: 60 },
    acid: { from: 5, to: 60 },
    protein: { from: 20, to: 180 },
    organelle: { from: 40, to: 300 },
    cell: { from: 60, to: 300 },
  },
} as const

/** Other organisms that meet the player's. Source: 06_ENERGY_MATH.md → Meetings. */
export const GUEST = {
  /** On average three in an hour: this time, the rest after a meeting and the visit itself. */
  every: 900,
  rest: 90,
  /** Its energy, as a share of the store of a usual organism with as many changes. */
  power: { from: 0.4, to: 1.2 },
  /** One change gives 5% to one of three ways. */
  perChange: 0.05 / 3,
  changes: { from: 0.6, to: 1.4 },
  mostChanges: 24,
  chance: { from: 0.2, to: 0.8 },
  /** Seconds of income. */
  gives: 360,
  takes: 240,
  /** Never more than this part of the energy. */
  mostShare: 0.1,
  /** The part of the income that it takes while it stays. */
  light: 0.5,
  stays: { from: 120, to: 240 },
  leastStay: 5,
  /** Seconds between two tries. */
  tryAgain: 30,
  /** To push away one that came in peace. */
  costs: 600,
  /** The player goes at another organism by its own will: a lot can be lost and won. With less energy it cannot. */
  fight: { needs: 10000, takes: { from: 10000, to: 14000 }, gives: { from: 10000, to: 14000 } },
  holds: { from: 4, to: 6 },
  /** Whiskers of light hold the two together; they almost touch, in pixels. */
  holdGap: 6,
  /** It looks for the player so long, then it swims on. */
  patience: 75,
  /** A player who steers swims at about 104. */
  topSpeed: 36,
  pull: 14,
  slide: 120,
  leaveSpeed: 70,
  partingSpeed: 60,
  turn: 0.35,
  /** The form is smaller than its circle: a touch begins at this part of the radius. */
  touch: 0.85,
  /** In peace it swims so far from the edge of the player, in pixels. */
  beside: { from: 50, to: 130 },
} as const

/** Proteins and organelles that join the player. */
export const VISITORS = {
  speed: { from: 18, to: 28 },
  /** All its amino acids for the price of one. The longer it is, the smaller the chance. */
  protein: { share: 1.2, mostShare: 0.6, away: { from: 180, to: 480 } },
  /** Rare, and rarely fits. */
  organelle: { share: 0.1, away: { from: 300, to: 700 }, leaves: 0.1 },
} as const

/** The cell. Source: 06_ENERGY_MATH.md → The cell. */
export const CELL = {
  /** From three organelles to a cell, in seconds. */
  birthSeconds: 7,
  /** Energy per second for each cell, on top of the organelles of the first one. */
  income: 1,
  /** From one cell to two, in seconds. */
  divisionSeconds: 8,
  strengthPerKind: 10,
  /** One amino acid is worth so many atoms of material. */
  atomsPerAcid: 10,
  /** The membrane lets in only a part of what touches it: the bigger, the more rarely. A try is cheap and is not paid back. */
  tries: {
    atom: { chance: 0.2, price: 200 },
    molecule: { chance: 0.15, price: 1800 },
    acid: { chance: 0.1, price: 3000 },
    protein: { chance: 0.05, price: 7200 },
    organelle: { chance: 0.03, price: 7500 },
  },
  /** An amino acid that the cell knows from its own organelles is let in more often. */
  own: 0.5,
  /** A green cell knows everything by a half. */
  greenKnows: 0.5,
  store: 45600,
  /** Things hold on to the membrane for so many seconds; no more of them at once. */
  clings: { from: 1, to: 2, most: 5 },
  swallowSeconds: 1.8,
  /** Without the player the chance is the same, but there is a rest after each try. */
  calmRest: { from: 200, to: 400 },
  /** While the game is closed: energy for one atom of material, and the most amino acids in one absence. */
  awayPrice: 1200,
  awayMost: 10,
} as const

/** Four cells become one body. */
export const ORGANISM = {
  /** First the player sees the four cells for a while, then they come together. In seconds. */
  waits: 6,
  birthSeconds: 12,
  radius: 90,
  /** Food becomes energy: so many seconds of the usual income. The chance is the same as for a cell. */
  food: { atom: 20, molecule: 60, acid: 120, protein: 600, organelle: 1200 },
  /** A try takes energy, and the same from everybody: who collects more pays it more easily. */
  prices: { atom: 25, molecule: 70, acid: 100, protein: 300, organelle: 500 },
  /** It lives, and that takes energy every second: so much with a full store, and less with less. */
  life: 11,
  /** Food of its own colour gives so much more. */
  loves: 1,
  /** A green one eats everything, and everything gives it so much more; nothing gives it twice as much. */
  green: 0.25,
  /** An atom that it does not use gives this part of a usual one. */
  unloved: 0.5,
  /** So many of them, with nothing loved between them, make it unwell: it loses some energy, in seconds of income. */
  unwell: { after: 10, takes: 120, mostShare: 0.05 },
  /** Without the player: a rest after each try, in seconds. */
  calmRest: { from: 20, to: 40 },
  /** Other cells are smaller than an organism. They see it and swim away, slower than a player who steers. */
  prey: {
    radius: 60,
    sees: 160,
    push: 25,
    topSpeed: 50,
    /** A new one comes on average after so many seconds; first it waits outside the screen for a moment. */
    arrives: 300,
    away: { from: 5, to: 30 },
    /** Half of them have the colour of the organism. */
    ownColour: 0.5,
    /** Without steering at it, only a real crash is a catch: the two come closer so fast, in pixels per second. */
    crash: 45,
    /** A hunt takes so much energy: for one cell, and for two, three or four. A crash without steering is free. */
    costs: [1000, 1500, 2000, 2500],
    swallowSeconds: 2.2,
    /** Nothing is sure: the chance to take in one cell, and two, three or four that live together. */
    chance: [0.6, 0.35, 0.2, 0.1],
    /** A cell that got away flies off, and for some seconds nothing happens between the two. */
    escapes: 130,
    rest: 4,
    /** A green organism eats any cell, but more rarely, and gets less from it. */
    green: { chance: 2 / 3, gives: 0.25 },
    /** In seconds of income, for each cell: one of its own colour gives, another one takes. */
    gives: { from: 400, to: 1200 },
    takes: { from: 60, to: 240 },
    /** It never takes more than this share of the energy. */
    mostShare: 0.2,
  },
} as const

/** Very rare organisms. Source: 11_ORGANISMS.md → Very rare organisms. */
export const RARE = {
  /** The chance of every creature, and of a creature that went the way of a form. */
  byLuck: 1 / 25,
  onWay: 1 / 4,
  ways: {
    sleptDays: 7,
    discovered: 20,
    /** How many of all golden sparks. */
    sparks: 0.75,
    ownFood: 0.6,
    bigFood: 0.5,
    caught: 15,
    /** The same amino acid so many times one after another. */
    row: 7,
    /** So many of its ten amino acids are the same. */
    pure: 6,
    /** Shares of the life as a cell. */
    steered: 0.8,
    drifted: 0.005,
    full: 0.5,
    fullFrom: 0.98,
  },
} as const

/** Other cells in the space. Source: 06_ENERGY_MATH.md → Other cells. */
export const STRANGER = {
  most: 1,
  radius: 110,
  speed: { from: 14, to: 22 },
  /** It notices the player from this distance, turns slowly and is slower than a player who steers. */
  sees: 330,
  pull: 6,
  topSpeed: 30,
  /** Seconds outside the screen; one time in some it leaves for good. */
  away: { from: 420, to: 1080 },
  leaves: 0.5,
  /** For a player with a cell: one comes from far away, on average after so many seconds. */
  arrives: 6300,
  swallows: 0.3,
  holds: { from: 3.5, to: 6 },
  /** Seconds in which it does not touch the player again. */
  rest: 90,
  partingSpeed: 100,
  /** The most it takes: a share of the energy, but not more than so many seconds of income. */
  takes: { share: 0.2, mostSeconds: 300, halfDefence: 40, material: 5 },
  /** How often it also takes an amino acid of the chain or some material. */
  takesPart: 0.25,
  /** Only when the player has two or three cells: it joins them after a touch, or keeps one of them. Defence makes the second smaller. */
  joins: 0.04,
  eats: 0.015,
} as const

/** An organism changes without an end. Source: 06_ENERGY_MATH.md → Evolution. */
export const EVOLUTION = {
  /** A mutation takes this energy out of the store. Below it there is no chance. */
  price: 15000,
  /** With a full store: hours until a mutation, on average. Each one makes the next wait longer. */
  wait: { first: 0.7, more: 0.9 },
  /** With just enough energy the chance is this part of the full one. */
  least: 0.15,
  gain: { from: 0.03, to: 0.07 },
  /** Recovery only makes the next mutation come sooner, so one mutation of it gives so many times more. */
  recovery: 3,
  /** What the organism eats turns the next mutation one way. */
  taste: {
    /** Every way keeps at least this chance. */
    least: 0.1,
    /** One meal, in points. They are divided between its atoms. */
    points: { atom: 1, molecule: 2, acid: 2, protein: 3, organelle: 3 },
    /** A whole cell of the organism's colour or of another one, and a won meeting: all of it pulls to the way of that colour. */
    colour: { ownCell: 5, otherCell: 15, won: 25 },
    /** Each way begins with so many points, so the first bites do not decide everything. */
    before: 40,
    /** It remembers about so many last points. */
    memory: 600,
    /** Rare atoms count for more: a point is divided by how common the atom is in food (measured, in percent). */
    common: { H: 44, O: 29, C: 19, N: 8 },
  },
  /** Seconds between two mutations, when several came while the game was closed. */
  rest: 12,
} as const

/** A creature from the secret door begins with this share of its store. Source: 03_MECHANICS.md → The secret door. */
export const DOOR = { energy: 0.2 } as const

/** Anabiosis: a creature that sleeps. Source: 06_ENERGY_MATH.md → Anabiosis. */
export const SLEEP = {
  /** It spends this share of its energy in a day. */
  perDay: 0.01,
  /** When this share is left, life stands still and nothing more is spent. */
  least: 0.5,
} as const
