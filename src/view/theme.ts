/** Colours and sizes of the game. Source: discovering/07_UI_UX.md and the prototype. */
export const theme = {
  font: { name: 'Unbounded', weight: 600 },
  textFont: { name: 'Inter', weight: 600 },
  text: '#F4FAFC',
  atoms: {
    H: '#E9E4DA',
    O: '#62D2F0',
    C: '#F0A35A',
    N: '#A57BF0',
  },
  sparks: {
    big: { colour: '#FFD38A', glow: 0.6 },
    small: { colour: 'rgba(255, 210, 130, 0.75)', width: 2, longest: 22 },
  },
  whispers: {
    size: 14,
    rise: 22,
    life: 2,
    energy: '#FFD58F',
    spark: '#FFC56B',
    pair: '#C8E6F0',
    good: '#9FF0E4',
    quiet: '#9DBBC8',
  },
  /** Atoms in the water shine less than the player. */
  atomGlow: 0.28,
  pairBond: { colour: '#BFE3EE', width: 2, from: 0.9, to: 0.35 },
  water: {
    centre: { x: 0.5, y: 0.45 },
    /** Radius as a share of the longer side of the screen. */
    radius: 0.8,
    stops: [
      [0, '#14465A'],
      [0.55, '#0B2A3B'],
      [1, '#051320'],
    ],
  },
  energySource: {
    /** Radius as a share of the screen height; the light stands on the left edge. */
    radius: 0.5,
    maxWidth: 0.45,
    stops: [
      [0, 'rgba(255, 205, 120, 0.5)'],
      [1, 'rgba(255, 205, 120, 0)'],
    ],
  },
  /** Three slow waves across the whole water. */
  currents: { colour: '#82DCEB', count: 3 },
  /** Three soft ribbons that bring energy from the source to the player. */
  stream: { colour: '#96E6F0', count: 3 },
  paleMolecules: { colour: '#9FD8E6', count: 12 },
  acids: { glycine: '#8FE3F0', alanine: '#F2B880', serine: '#B8A6F5', valine: '#9BE0B0' },
  acid: {
    glow: 0.3,
    bond: 'rgba(169, 240, 245, 0.7)',
    nameSize: 12,
    nameColour: '#DDEFF4',
    nameGap: 3,
  },
  chain: {
    bond: { colour: '#FFD68C', width: 3, from: 0.85, to: 0.85 },
    /** Inside the balls of a chain: small atoms and thin lines, so ten molecules stay calm. */
    atomSize: 0.55,
    lineSize: 0.5,
    sway: { angle: 0.06, speed: 0.5 },
  },
  organelle: {
    gap: 14,
    settleTime: 0.5,
    sway: { angle: 0.09, speed: 0.4 },
    breath: { size: 0.018, speed: 0.9 },
    kinds: { mitochondrion: '#8FE3F0', vacuole: '#F2B880', ribosome: '#B8A6F5', chloroplast: '#9BE0B0' },
    /** The second colour of a creature that has only one kind. */
    deepKinds: {
      mitochondrion: '#62D2F0',
      vacuole: '#FFC56B',
      ribosome: '#A57BF0',
      chloroplast: '#3FA99D',
    },
  },
  cell: { speed: 0.8, size: 0.022, sway: { angle: 0.05, speed: 0.25 } },
  organism: {
    breath: { size: 0.025, speed: 0.8 },
    swing: { size: 0.075, speed: 0.9 },
    sway: { angle: 0.12, speed: 0.17 },
    light: { size: 0.12, speed: 0.9 },
  },
  /** Molecules in the water and everything about meeting them. */
  meeting: { colour: '#B9A0F0' },
  /** The first minute of a new player: the light around the player, in pixels, and the fade in seconds. */
  darkness: { colour: '3, 12, 20', light: 70, edge: 260, fade: 2.5 },
  aim: {
    /** The nearest atom shows its chance from this distance between the edges. */
    reach: 170,
    line: 'rgba(255, 230, 170, 0.75)',
    good: { from: 0.6, colour: '#9FF0E4' },
    fair: { from: 0.2, colour: '#FFD58F' },
    low: '#B9CDD6',
    note: '#C9DEE6',
  },
  joy: {
    rings: { count: 6, goldCount: 3, delay: 0.12, speed: 140, fade: 1.2, width: 3 },
    gold: '#FFE2A8',
    flash: { strength: 0.22, seconds: 1.2, secondsForStage: 2.5 },
  },
  player: {
    shell: { colour: '#8FE3F0', readyColour: '#FFD99A', glow: 0.25, changeTime: 0.6 },
    /** Atoms and bonds inside a molecule. */
    molecule: { glow: 0.4, sway: { angle: 0.25, speed: 0.3 }, settleTime: 0.35 },
    /** One line for a single bond, two or three thinner ones for double and triple. */
    bonds: {
      1: { colour: '#A9F0F5', width: 3.5, from: 0.75, to: 0.75, offsets: [0] },
      2: { colour: '#A9F0F5', width: 2.5, from: 0.75, to: 0.75, offsets: [-4, 4] },
      3: { colour: '#A9F0F5', width: 2, from: 0.75, to: 0.75, offsets: [-6, 0, 6] },
    },
    freeBond: { colour: '#BFF3FF', glow: 0.55 },
    core: { extraRadius: 6, glow: 0.5 },
    orbit: { colour: '#C8F5FF', alpha: 0.45, width: 1.2, electron: '#BFF3FF', electronRadius: 3 },
  },
} as const
