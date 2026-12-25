import { Container } from 'pixi.js'
import type { Body, Size } from '../../rules/motion'
import type { Random } from '../../rules/random'
import { theme } from '../theme'
import { Backdrop } from './backdrop'
import { Currents } from './currents'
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
  private readonly light = new Backdrop(({ height }) => ({
    x: 0,
    y: height / 2,
    radius: height * theme.energySource.radius,
    stops: theme.energySource.stops,
  }))
  private readonly currents = new Currents()
  private readonly molecules: PaleMolecules
  private readonly stream = new EnergyStream()

  constructor(random: Random) {
    super()
    this.molecules = new PaleMolecules(random)
    this.addChild(this.deep, this.currents, this.molecules, this.light, this.stream)
  }

  resize(size: Size): void {
    this.deep.resize(size)
    this.light.resize(size, theme.energySource.maxWidth)
    this.currents.resize(size)
    this.molecules.resize(size)
  }

  update(time: number, seconds: number, player: Body, size: Size): void {
    this.currents.update(time)
    this.molecules.update(seconds)
    this.stream.update(time, player, size)
  }
}
