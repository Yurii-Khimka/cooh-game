/** Colours and sizes of the game. Source: discovering/07_UI_UX.md and the prototype. */
export const theme = {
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
} as const
