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
  whispers: { size: 14, rise: 22, life: 2, energy: '#FFD58F', spark: '#FFC56B', pair: '#C8E6F0' },
  /** Atoms in the water shine less than the player. */
  atomGlow: 0.28,
  pairBond: { colour: '#BFE3EE', width: 2 },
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
  player: {
    shell: { colour: '#8FE3F0', readyColour: '#FFD99A', extraRadius: 16, glow: 0.25, changeTime: 0.6 },
    core: { extraRadius: 6, glow: 0.5 },
    orbit: { colour: '#C8F5FF', alpha: 0.45, width: 1.2, electron: '#BFF3FF', electronRadius: 3 },
  },
} as const
