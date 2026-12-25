/** Every text the player can read. The game speaks English. */
export const texts = {
  energy: 'Energy',
  income: (perSecond: number) => `+${Number(perSecond.toFixed(2))} per second`,
  gained: (energy: number) => `+${energy}`,
  spark: (energy: number) => `+${energy} spark`,

  stagesLabel: 'Stages of life',
  stages: ['Atom', 'Molecule', 'Amino acid', 'Organelle', 'Cell', 'Organism'],
  atoms: { H: 'Hydrogen', O: 'Oxygen', C: 'Carbon', N: 'Nitrogen' },
  aminoAcids: { glycine: 'glycine', alanine: 'alanine', serine: 'serine' },
  nearest: (goal: string) => `nearest: ${goal}`,
  collected: (atom: string, have: number, need: number) => `${atom} ${have} of ${need}`,

  pause: 'Pause',
  resume: 'Continue',
  fullScreen: 'Full screen',
  leaveFullScreen: 'Leave full screen',
  steeringHint: 'Hold the mouse to lead the atom · space to pause',
  paused: 'Paused · press space to continue',

  cannotStart: 'COOH could not start here. Please try a recent version of Chrome, Edge, Firefox or Safari.',
} as const
