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
  /** Shades of one colour for each family. */
  acids: {
    glycine: '#8FE3F0',
    asparticAcid: '#62CDEB',
    glutamicAcid: '#79BDF2',
    glutamine: '#A6E9EE',
    proline: '#5FC4D6',
    alanine: '#F2B880',
    lysine: '#F6A06C',
    arginine: '#F3CB7E',
    histidine: '#EE9C86',
    serine: '#B8A6F5',
    threonine: '#A08DF0',
    asparagine: '#CDB2F6',
    tyrosine: '#C79BEA',
    valine: '#9BE0B0',
    leucine: '#7FD69F',
    isoleucine: '#B4E5A2',
    phenylalanine: '#72D3B4',
    tryptophan: '#8CCB8A',
  },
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
    settleInCell: 0.2,
    sway: { angle: 0.09, speed: 0.4 },
    breath: { size: 0.018, speed: 0.9 },
    kinds: { mitochondrion: '#8FE3F0', vacuole: '#F2B880', ribosome: '#B8A6F5', chloroplast: '#9BE0B0' },
    /** The second colour of a creature. */
    deepKinds: {
      mitochondrion: '#4FB9DE',
      vacuole: '#F08F6A',
      ribosome: '#8E7BEA',
      chloroplast: '#4DBE93',
    },
  },
  cell: { speed: 0.8, size: 0.022, sway: { angle: 0.05, speed: 0.25 } },
  organism: {
    sway: { angle: 0.12, speed: 0.17 },
  },
  evolution: { gold: '#FFD58F' },
  /** The glow shows the energy of a guest. */
  guest: {
    glow: '#FFD58F',
    reach: 2.1,
    alpha: { from: 0.1, to: 0.75 },
    rays: [
      { bend: -150, width: 5, alpha: 0.2 },
      { bend: -122, width: 16, alpha: 0.2 },
      { bend: -92, width: 9, alpha: 0.26 },
      { bend: -60, width: 14, alpha: 0.24 },
      { bend: 60, width: 14, alpha: 0.24 },
      { bend: 90, width: 9, alpha: 0.26 },
      { bend: 124, width: 16, alpha: 0.2 },
      { bend: 150, width: 5, alpha: 0.2 },
    ],
  },
  /** A rare form that the player does not have yet: a dark shape in the water. */
  rare: { seed: 11, shadow: { main: '#3C7D94', deep: '#1E5870', cover: 'rgb(18 62 82 / 80%)' } },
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
