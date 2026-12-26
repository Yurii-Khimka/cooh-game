/** Pictures are drawn when they come near the screen: there can be many creatures. */
export class Pictures {
  private readonly watcher: IntersectionObserver
  private readonly toDraw = new Map<Element, () => Element>()

  constructor(root: Element) {
    this.watcher = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) if (isIntersecting) this.draw(target)
      },
      { root, rootMargin: '200px' },
    )
  }

  add(place: Element, picture: () => Element): void {
    this.toDraw.set(place, picture)
    this.watcher.observe(place)
  }

  clear(): void {
    this.watcher.disconnect()
    this.toDraw.clear()
  }

  private draw(place: Element): void {
    this.watcher.unobserve(place)
    const picture = this.toDraw.get(place)
    this.toDraw.delete(place)
    if (picture) place.replaceChildren(picture())
  }
}
