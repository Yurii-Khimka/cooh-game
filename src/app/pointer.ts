import type { Lead } from '../rules/motion'

/** Turns the mouse into a lead: hold to lead the entity, let go to let it drift. */
export class Pointer {
  private held: number | null = null
  private isInside = false
  private readonly place = { x: 0, y: 0 }

  constructor(surface: HTMLElement) {
    surface.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || this.held !== null) return
      this.held = event.pointerId
      this.move(event)
      // Keeps the moves coming when the cursor leaves the window.
      surface.setPointerCapture(event.pointerId)
    })
    surface.addEventListener('pointermove', (event) => {
      if (this.held !== null && event.pointerId !== this.held) return
      this.isInside = true
      this.move(event)
    })
    surface.addEventListener('pointerleave', () => {
      this.isInside = false
    })
    const letGo = (): void => {
      this.held = null
    }
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      surface.addEventListener(name, (event) => {
        if (event.pointerId === this.held) letGo()
      })
    }
    window.addEventListener('blur', letGo)
    document.addEventListener('visibilitychange', letGo)
    // A pinch on a touchpad must not zoom the page.
    surface.addEventListener('wheel', (event) => event.preventDefault(), { passive: false })
  }

  get lead(): Lead {
    return this.held === null ? null : this.place
  }

  /** Where the free cursor is, or null when it leads the entity or is not over the water. */
  get hover(): Readonly<{ x: number; y: number }> | null {
    return this.held === null && this.isInside ? this.place : null
  }

  private move(event: PointerEvent): void {
    this.place.x = event.clientX
    this.place.y = event.clientY
  }
}
