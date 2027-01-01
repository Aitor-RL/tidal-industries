import { describe, expect, it } from 'vitest'
import {
  advance, command, expansionCost, grid, maxAbsenceMs, maxLevel, newGame, price, slotsFor, stockLimit,
  validSlot, type Command, type Game,
} from '../src/domain/game'
import { decode, IncompatibleSave } from '../src/persistence/save'

function act(game: Game, ...actions: Command[]) {
  for (const action of actions) {
    const result = command(game, action)
    expect(result.error).toBeUndefined()
    game = result.game
  }
  return game
}

function funded(level = 2): Game {
  return { ...newGame(), level, cash: 5_000_000, earned: 5_000_000, plates: 1_000_000, produced: 1_000_000 }
}

function load(game: Game) {
  return decode(JSON.parse(JSON.stringify({
    edition: 'expedition', schema: 4, balance: 4, id: 'bahía', revision: 1, at: 0, game,
  }))).game
}

const collect = (index: number): Command => ({ type: 'pickup', index })
const crane: Command = { type: 'install', slot: 0, kind: 'crane' }
const expand: Command = { type: 'expand' }
const improve: Command = { type: 'coast', project: 'refinery' }

describe('Inicio en tierra', () => {
  it('vende automáticamente y permite comprar la primera grúa tras 40 unidades', () => {
    let g = load(newGame())
    expect(slotsFor(g.level)).toEqual([])
    expect(stockLimit(g)).toBe(5)
    expect(command(g, crane).error).toBeTruthy()
    expect(command(g, expand).error).toBeTruthy()
    // Cuatro lotes de 3 + 2 + 3 + 2 unidades por cada 30 segundos.
    for (let i = 0; i < 4; i++) {
      g = advance(act(g, collect(0), collect(1)), 15_000)
      g = advance(act(g, collect(4), collect(3)), 15_000)
      if (i === 0) {
        expect(g.cash).toBe(50)
        g = act(g, expand)
        expect(slotsFor(g.level)).toEqual([0])
      }
    }
    expect(g.ms).toBe(120_000)
    expect(g.cash).toBe(150)
    g = act(g, crane)
    expect(g.cash).toBe(0)
    expect(price(g, 'crane')).toBe(400)
    expect(advance(g, 11_999).processingQty).toBe(0)
    const delivered = advance(g, 12_000)
    expect([delivered.stock, delivered.processingQty]).toEqual([1, 1])
    expect(advance(delivered, 6000).cash).toBe(10)
  })

  it('amplía casilla por casilla, sin reemplazar los huecos adquiridos', () => {
    let g = funded(0)
    for (let count = 1; count <= maxLevel; count++) {
      const previous = g
      g = act(g, expand)
      expect(g.cash).toBe(previous.cash - expansionCost(previous))
      expect(slotsFor(count).slice(0, -1)).toEqual(slotsFor(count - 1))
      expect(slotsFor(count).every(slot => validSlot(count, slot))).toBe(true)
      expect(load(g)).toEqual(g)
    }
    expect(grid(g.level)).toEqual({ cols: 5, rows: 4 })
    expect(new Set(slotsFor(maxLevel)).size).toBe(20)
    expect(command(g, expand).game).toBe(g)
  })

  it('guarda y restaura la última mejora terrestre', () => {
    const g = act(funded(), improve, improve, improve)
    expect(load(g).refinery).toBe(4)
    expect(stockLimit(g)).toBe(30)
    expect(command(g, improve).game).toBe(g)
  })

  it('reserva las parcelas de la costa para después de instalar una grúa', () => {
    const pad: Command = { type: 'coast', project: 'pad' }
    const grove: Command = { type: 'coast', project: 'grove' }
    const g = funded()
    expect(command(g, pad).game).toBe(g)
    expect(command(g, grove).game).toBe(g)
    const unlocked = act(g, crane, pad, { type: 'sell', id: 1 }, grove)
    expect(load(unlocked).grove).toBe(true)
  })
})

describe('Almacén compartido', () => {
  it('el imán descarga una unidad ahora y las otras dos al liberarse espacio', () => {
    const full = act(newGame(), collect(0), collect(1), collect(4))
    expect([full.stock, full.magnet, full.magnetIndex]).toEqual([5, 2, 4])
    expect(command(full, collect(6)).game).toBe(full)
    const middle = advance(load(full), 3000)
    expect(middle.magnet).toBe(1)
    const done = advance(load(middle), 21_000)
    expect([done.magnet, done.magnetIndex, done.stock, done.cash]).toEqual([0, -1, 0, 40])
    expect(full.unloading).toEqual([0])
    expect(() => load({ ...full, unloading: [0, 0] })).toThrow()
    expect(() => load({ ...full, unloading: [] })).toThrow()
  })

  it('las grúas conservan el turno y su carga al moverlas, venderlas y recargar', () => {
    const active = advance(act(funded(), crane), 11_999)
    const busy = act(active, collect(0), collect(4), collect(1))
    const waiting = advance(busy, 1)
    expect(waiting.unloading).toEqual([0, 1])
    expect(waiting.machines[0].cargo).toBe(2)
    const moved = act(load(waiting), { type: 'move', id: 1, slot: 1 })
    expect(moved.machines[0].cargo).toBe(2)
    const sold = act(moved, { type: 'sell', id: 1 })
    expect(sold.unloading).toEqual([0])
    expect(advance(load(sold), 30_000).produced - active.produced).toBe(10)
    expect(advance(moved, 9000).machines[0].cargo).toBe(1)
    expect(advance(moved, 12_000).unloading).toEqual([])
  })

  it('cada refinadora reserva su propio material y nunca duplica una venta', () => {
    const g = act(funded(),
      { type: 'install', kind: 'mill', slot: 0 },
      { type: 'install', kind: 'mill', slot: 1 },
      collect(0))
    expect(g.stock).toBe(0)
    expect(g.machines.map(m => m.cargo)).toEqual([1, 1])
    const improved = act(g, { type: 'upgrade', attribute: 'speed', id: 1 })
    expect(improved.machines.map(m => m.due)).toEqual([5400, 6000])
    expect(advance(load(improved), 5400).cash - improved.cash).toBe(10)
    expect(advance(load(improved), 6000).cash - improved.cash).toBe(15)
    const sold = act(g, { type: 'sell', id: 2 })
    expect(advance(load(sold), 6000).cash - sold.cash).toBe(15)
  })

  it('resuelve ocho horas igual en un paso o en avances con guardado intermedio', () => {
    const g = act(funded(4), crane, { type: 'install', kind: 'crane', slot: 1 },
      { type: 'install', kind: 'mill', slot: 5 }, { type: 'install', kind: 'depot', slot: 6 },
      { type: 'upgrade', id: 1, attribute: 'capacity' }, collect(0))
    const first = 456_789
    const one = advance(g, maxAbsenceMs)
    const two = advance(load(advance(g, first)), maxAbsenceMs - first)
    expect(load(one)).toEqual(two)
  })
})

describe('Migración de Expedición', () => {
  it.each([2, 3])('conserva las veinte parcelas, máquinas y lotes desde v%i', schema => {
    const game = {
      ...funded(6), cash: 0, stock: 3, processingQty: 4, processingUntil: 2000, nextMachineId: 2,
      readyAt: Array(schema === 2 ? 10 : 11).fill(0),
      refinery: schema === 2 ? undefined : 4,
      machines: [{ id: 1, slot: 19, kind: 'mill', speed: 1, capacity: 1, started: 0,
        due: schema === 2 ? 5000 : 9000, invested: 100 }],
    }
    const save = decode({ edition: 'expedition', schema, balance: schema, id: 'anterior', revision: 1, at: 0, game })
    expect(save.schema).toBe(4)
    expect(save.game.level).toBe(20)
    expect(save.game.refinery).toBe(schema === 2 ? 1 : 4)
    expect(save.game.machines[0].slot).toBe(19)
    expect(advance(load(save.game), 20_000).produced - game.produced).toBe(7)
  })

  it('protege guardados clásicos y futuros', () => {
    expect(() => decode({schema: 1})).toThrow(IncompatibleSave)
    expect(() => decode({schema: 5})).toThrow(IncompatibleSave)
  })
})
