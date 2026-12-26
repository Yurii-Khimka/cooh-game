import { Container } from 'pixi.js'
import type { Body, Size } from '../../rules/motion'
import type { Random } from '../../rules/random'
import { ORGANISM } from '../../rules/balance'
import type { Spot } from '../geometry'
import { theme } from '../theme'
import { Backdrop } from './backdrop'
import { Currents } from './currents'
import { placeEnergyLight } from './energyLight'
import { EnergyStream } from './energyStream'
import { PaleMolecules } from './paleMolecules'

/** Everything behind the player, from the deep water to the light of the energy source. */
export class Water extends Container {
  private readonly deep = new Backdrop(({ width, height }) => ({
    x: width * theme.water.centre.x,
    y: height * theme.water.centre.y,
    radius: Math.max(width, height) * theme.water.radius,
    stops: theme.water.stops,
  }))
  private readonly light = new Backdrop((size) => ({
    ...placeEnergyLight(size),
    stops: theme.energySource.stops,
  }))
  private readonly currents = new Currents()
  private readonly molecules: PaleMolecules
  private readonly stream = new EnergyStream()
  /** To a guest that takes a part of the light. */
  private readonly otherStream = new EnergyStream(theme.guest.glow)
  private share = 0

  constructor(random: Random) {
    super()
    this.molecules = new PaleMolecules(random)
    this.addChild(this.deep, this.currents, this.molecules, this.light, this.stream, this.otherStream)
  }

  resize(size: Size): void {
    this.deep.resize(size)
    this.light.resize(size, theme.energySource.maxWidth)
    this.currents.resize(size)
    this.molecules.resize(size)
  }

  /** `guest`: who takes a part of the light now. */
  update(time: number, seconds: number, player: Body, size: Size, guest: Spot | null): void {
    this.currents.update(time)
    this.molecules.update(seconds)
    this.stream.update(time, player, size)
    this.share += ((guest ? 1 : 0) - this.share) * (1 - Math.exp(-seconds / 0.8))
    this.stream.alpha = 1 - this.share / 2
    this.otherStream.alpha = this.share * 1.4
    this.otherStream.visible = this.share > 0.01
    if (guest) this.otherStream.update(time + 3, { ...guest, radius: ORGANISM.radius }, size)
  }
}
