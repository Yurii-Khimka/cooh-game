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

  discovered: (name: string) => `Discovered: ${name}`,
  joinedYou: (kind: string) => `${kind} joined you`,
  placeTaken: (kind: string, out: string) => `${kind} took the place of ${out.toLowerCase()}`,
  nowYouAre: (name: string, formula: string) => `Now you are ${name}, ${formula}`,
  /** The big words and the small words under them. */
  newStage: {
    atom: ['Atom', ''],
    molecule: ['Molecule', 'You are not alone any more'],
    aminoAcid: ['Amino acid', 'The first brick of life'],
  },

  spark: (energy: number) => `+${energy} spark`,

  stagesLabel: 'Stages of life',
  stages: ['Atom', 'Molecule', 'Amino acid', 'Organelle', 'Cell', 'Organism'],
  atoms: { H: 'Hydrogen', O: 'Oxygen', C: 'Carbon', N: 'Nitrogen' },
  aminoAcids: { glycine: 'glycine', alanine: 'alanine', serine: 'serine' },
  nearest: (name: string, goal: string) => `${name} · nearest: ${goal}`,
  collected: (atom: string, have: number, need: number) => `${atom} ${have} of ${need}`,

  pause: 'Pause',
  resume: 'Continue',
  fullScreen: 'Full screen',
  leaveFullScreen: 'Leave full screen',
  steeringHint: 'Hold the mouse to lead the atom · space to pause',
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
    halfBack: 'If it lets go, half of the energy comes back',
  },

  help: {
    name: 'Help',
    title: 'How life grows here',
    rules: [
      'Hold the mouse to swim. Let go to drift.',
      'Golden sparks from the left give energy.',
      'Swim into an atom to join it. More energy means a better chance.',
      'If it lets go, half of the energy comes back.',
      'A new atom can take the place of an old one. You can never get stuck.',
      'Energy grows a little even while you are away.',
    ],
    back: 'Back to the water',
  },
  startAgain: {
    name: 'Start again',
    question: 'Start again from one atom?',
    warning: 'Your molecule, energy and discoveries will be gone for good.',
    keep: 'Keep playing',
  },
  welcomeBack: 'While you were away',
  grownAway: (energy: number) => `+${energy} energy`,
  notSaved: 'Progress is not saved here',
  notSavedWhy: 'This browser window does not keep data',

  cannotStart: 'COOH could not start here. Please try a recent version of Chrome, Edge, Firefox or Safari.',
} as const
