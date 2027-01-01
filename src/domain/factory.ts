import type { Game } from './game'
import { workerAssignments } from './forestry'

export type Kind = 'crane' | 'mill' | 'depot' | 'forest' | 'house' | 'road'
export type Attribute = 'speed' | 'capacity'
export interface Machine {
  id: number
  slot: number
  kind: Kind
  speed: number
  capacity: number
  started: number
  due: number
  cargo: number
  workers: number
  invested: number
}

export interface Factory {
  cash: number
  earned: number
  stock: number
  level: number
  machines: Machine[]
  nextMachineId: number
  readyAt: number[]
  processingUntil: number
  processingQty: number
  magnet: number
  magnetIndex: number
  // El 0 identifica el imán y los demás son ID de grúas o bosques.
  unloading: number[]
  regrowth: number[]
  cranePad: boolean
  grove: boolean
  refinery: number
}

export type FactoryCommand =
  | { type: 'pickup'; index: number }
  | { type: 'chop'; id: number }
  | { type: 'hire'; id: number }
  | { type: 'expand' }
  | { type: 'install'; kind: Kind; slot: number }
  | { type: 'move'; id: number; slot: number }
  | { type: 'upgrade'; id: number; attribute: Attribute }
  | { type: 'sell'; id: number }
  | { type: 'coast'; project: CoastProject }

// Los rectángulos antiguos se completan sin renumerar sus casillas.
const order = [0, 1, 5, 6, 2, 7, 10, 11, 12, 3, 8, 13, 15, 16, 17, 18, 4, 9, 14, 19]
export const initialSlots = 4
export const startingCash = 60
const expansionPrices = [
  50, 200, 600, 1500, 2400, 3600, 5400, 8100,
  12000, 17500, 25000, 36000, 51000, 72000, 99000, 135000,
]
const refineries = [
  { time: 3000, batch: 1, storage: 5, upgrade: 240 },
  { time: 1800, batch: 1, storage: 10, upgrade: 750 },
  { time: 1700, batch: 2, storage: 18, upgrade: 2300 },
  { time: 1500, batch: 3, storage: 30, upgrade: 0 },
]
const clusters = [3, 2, 1, 2, 3, 1, 3, 2, 1, 2]
const basePrices: Record<Kind, number> = {
  crane: 200, mill: 300, depot: 120, forest: 30, house: 50, road: 10,
}
export const growthTime = 30_000
export const timberYield = 4
export const maxWorkers = 3
export const hireCost = (m: Machine) =>
  m.kind === 'house' && m.workers < maxWorkers ? 40 * 2 ** m.workers : 0
export const padSlot = 20
export type CoastProject = 'pad' | 'grove' | 'refinery'
export const maxRefinery = refineries.length
export const woodIndex = clusters.length
export const woodCooldown = 30_000
export const projectsPaused = true
export function landUnlocked(g: Factory) {
  return g.level >= initialSlots
}

export function coastCost(g: Factory, project: CoastProject) {
  if (project === 'pad') return g.cranePad ? 0 : 90
  if (project === 'grove') return 0
  return refineries[g.refinery - 1].upgrade
}
export const maxLevel = order.length
export const maxUpgrade = 10
export const pickupCooldown = 8_000
export const processingTime = refineries[0].time
export const clusterCount = clusters.length + 1

export function newFactory(): Factory {
  return {
    cash: startingCash, earned: 0, stock: 0, level: initialSlots, machines: [], nextMachineId: 1,
    magnet: 0, magnetIndex: -1, unloading: [], regrowth: [],
    readyAt: Array(clusterCount).fill(0), processingUntil: 0, processingQty: 0,
    cranePad: false, grove: false, refinery: 1,
  }
}

export const slotsFor = (level: number) => order.slice(0, level)

export function grid(level: number) {
  let rows = 0, cols = 0
  for (let i = 0; i < level && i < order.length; i++) {
    rows = Math.max(rows, Math.floor(order[i] / 5) + 1)
    cols = Math.max(cols, order[i] % 5 + 1)
  }
  return { cols, rows }
}

export function validSlot(level: number, slot: number) {
  const index = order.indexOf(slot)
  return index !== -1 && index < level
}

export const pickupAmount = (index: number) => index === woodIndex ? 4 : clusters[index] ?? 0
export const expansionCost = (g: Factory) => expansionPrices[g.level - initialSlots] ?? 0
export const unitValue = (g: Factory) => 5 + g.refinery - 1
export const refineryTime = (g: Factory) => refineries[g.refinery - 1].time
export const refineryBatch = (g: Factory) => refineries[g.refinery - 1].batch
export const usableSlot = (g: Factory, slot: number, kind: Kind) =>
  slot === padSlot ? g.cranePad && kind === 'crane' : validSlot(g.level, slot)

export function price(g: Factory, kind: Kind) {
  if (kind === 'road') return basePrices.road
  const count = g.machines.filter(m => m.kind === kind).length
  if (kind === 'crane' && count > 0) return Math.ceil(400 * 2.5 ** (count - 1) / 5) * 5
  return Math.ceil(basePrices[kind] * 1.85 ** count / 5) * 5
}

export function upgradeCost(m: Machine, attribute: Attribute) {
  if (m.kind === 'road' || m.kind === 'forest' || m.kind === 'house') return 0
  if (m[attribute] >= maxUpgrade || (m.kind === 'depot' && attribute === 'speed')) return 0
  const factor = attribute === 'capacity' ? 0.75 : 0.6
  return Math.ceil(basePrices[m.kind] * factor * 1.95 ** (m[attribute] - 1) / 5) * 5
}

export function cycleTime(m: Machine) {
  if (m.kind === 'forest') return growthTime
  if (m.kind !== 'crane' && m.kind !== 'mill') return 0
  return Math.round((m.kind === 'crane' ? 120 : 60) * 0.90 ** (m.speed - 1)) * 100
}

export function output(m: Machine) {
  if (m.kind === 'depot') return m.capacity * 24
  if (m.kind === 'forest') return timberYield
  if (m.kind === 'road' || m.kind === 'house') return 0
  const base = m.kind === 'crane' ? 2 : 1
  return base + (m.capacity - 1)
}

export const stockLimit = (g: Factory) => g.machines.reduce(
  (total, machine) => total + (machine.kind === 'depot' ? output(machine) : 0),
  refineries[g.refinery - 1].storage,
)

export const refund = (m: Machine) => Math.floor(m.invested * 0.7)

function harvest(g: Game, forest: Machine, time: number) {
  forest.cargo = timberYield
  forest.started = time
  forest.due = time + growthTime
  g.unloading.push(forest.id)
}

// Una descarga incompleta conserva el resto en el imán, grúa o bosque de origen.
function unload(g: Game, limit: number) {
  while (g.unloading.length && g.stock < limit) {
    const id = g.unloading[0]
    const source = id === 0 ? null : g.machines.find(m => m.id === id)!
    const cargo = source ? source.cargo : g.magnet
    const accepted = Math.min(limit - g.stock, cargo)
    g.stock += accepted
    if (source) source.cargo -= accepted
    else {
      g.magnet -= accepted
      if (!g.magnet) g.magnetIndex = -1
    }
    if (accepted === cargo) g.unloading.shift()
  }
}

// Las refinadoras reservan al inicio. Dos ciclos simultáneos nunca venden la misma unidad.
function managedForests(g: Game) {
  return workerAssignments(g).map(a => g.machines.find(m => m.id === a.forestId)!)
}

function harvestReady(g: Game, time: number, managed: Machine[]) {
  for (const forest of managed) {
    if (!forest.due && !forest.cargo) harvest(g, forest, time)
  }
}

export function schedule(g: Game, time: number, limit = stockLimit(g), managed = managedForests(g)) {
  harvestReady(g, time, managed)
  unload(g, limit)
  if (!g.processingUntil && g.stock) {
    g.processingQty = Math.min(g.stock, refineryBatch(g))
    g.stock -= g.processingQty
    g.processingUntil = time + refineryTime(g)
    unload(g, limit)
  }
  for (const m of g.machines) {
    if (m.kind !== 'mill' || m.due || !g.stock) continue
    m.cargo = Math.min(g.stock, output(m))
    g.stock -= m.cargo
    m.started = time
    m.due = time + cycleTime(m)
    unload(g, limit)
  }
  // La carga anterior puede haber terminado de descargarse en este instante.
  harvestReady(g, time, managed)
  unload(g, limit)
  if (g.stock >= limit) return
  for (const m of g.machines) {
    if (m.kind !== 'crane' || m.due || m.cargo) continue
    m.started = time
    m.due = time + cycleTime(m)
  }
}

function sellMaterial(g: Game, amount: number) {
  const cash = amount * unitValue(g)
  g.plates += amount
  g.produced += amount
  g.cash += cash
  g.earned += cash
}

// Los finales de ciclo coincidentes se liquidan antes de asignar material nuevo.
export function advanceFactory(g: Game, end: number) {
  const limit = stockLimit(g)
  const managed = managedForests(g)
  if (g.regrowth.length) g.regrowth = g.regrowth.filter(at => at > end)
  for (;;) {
    let at = g.processingUntil || Infinity
    for (const m of g.machines) if (m.due && m.due < at) at = m.due
    if (at > end) break
    if (g.processingUntil === at) {
      sellMaterial(g, g.processingQty)
      g.processingQty = 0
      g.processingUntil = 0
    }
    for (const m of g.machines) {
      if (m.due !== at) continue
      if (m.kind === 'crane') {
        m.cargo = output(m)
        g.unloading.push(m.id)
      } else if (m.kind === 'mill') {
        sellMaterial(g, m.cargo)
        m.cargo = 0
      }
      m.due = m.started = 0
    }
    schedule(g, at, limit, managed)
  }
}

export function factoryCommand(g: Game, action: FactoryCommand): { game: Game; error?: string } {
  const reject = (error: string) => ({ game: g, error })
  const next = { ...g, machines: g.machines.map(m => ({ ...m })), unloading: [...g.unloading] }
  const funds = (cost: number) => reject('Te faltan ' + (cost - g.cash) + ' $')
  if ('slot' in action) {
    const kind = action.type === 'install' ? action.kind : g.machines.find(m => m.id === action.id)?.kind
    if (!kind || !usableSlot(g, action.slot, kind)) return reject('Elige una casilla de la balsa o una base costera para grúa')
    if (g.machines.some(m => m.slot === action.slot)) return reject('Esa casilla ya está ocupada')
  }
  switch (action.type) {
    case 'pickup': {
      const i = action.index
      if (!Number.isInteger(i) || i < 0 || i >= clusterCount) return reject('Lote desconocido')
      if (i === woodIndex && !g.grove) return reject('Planta árboles para poder podarlos')
      if (g.readyAt[i] > g.ms) return reject('Todavía no ha llegado otro lote')
      if (g.magnet) return reject('El imán todavía está descargando')
      next.magnet = pickupAmount(i)
      next.magnetIndex = i
      next.unloading.push(0)
      next.readyAt = [...g.readyAt]
      next.readyAt[i] = g.ms + (i === woodIndex ? woodCooldown : pickupCooldown)
      break
    }
    case 'coast': {
      if (action.project === 'grove') return reject('Planta árboles en una casilla libre del muelle')
      const cost = coastCost(g, action.project)
      if (!cost) return reject('Esta mejora ya está instalada')
      if (g.cash < cost) return funds(cost)
      next.cash -= cost
      if (action.project === 'pad') next.cranePad = true
      if (action.project === 'refinery') next.refinery++
      break
    }
    case 'expand': {
      if (g.level >= maxLevel) return reject('La balsa ya tiene su tamaño máximo')
      const cost = expansionCost(g)
      if (g.cash < cost) return funds(cost)
      next.cash -= cost
      next.level++
      break
    }
    case 'install': {
      const { kind, slot } = action
      const cost = price(g, kind)
      if (!Number.isSafeInteger(cost)) return reject('Máquina desconocida')
      if (g.cash < cost) return funds(cost)
      next.cash -= cost
      // Vender y replantar un bosque no adelanta el próximo corte.
      const due = kind === 'forest' ? next.regrowth[0] ?? 0 : 0
      if (due) next.regrowth = next.regrowth.slice(1)
      next.machines.push({
        kind, slot, id: next.nextMachineId++, speed: 1, capacity: 1, workers: 0,
        started: due ? due - growthTime : 0, due, cargo: 0, invested: cost,
      })
      break
    }
    default: {
      const machine = next.machines.find(m => m.id === action.id)
      if (!machine) return reject('Esa máquina ya no está en la balsa')
      if (action.type === 'chop') {
        if (machine.kind !== 'forest') return reject('Elige una parcela de árboles')
        if (machine.due) return reject('Los árboles están creciendo')
        if (machine.cargo) return reject('La madera está esperando espacio en el depósito')
        harvest(next, machine, g.ms)
      } else if (action.type === 'hire') {
        const cost = hireCost(machine)
        if (!cost) return reject('Necesitas una casa con plazas libres')
        if (g.cash < cost) return funds(cost)
        next.cash -= cost
        machine.invested += cost
        machine.workers++
      } else if (action.type === 'move') {
        machine.slot = action.slot
      } else if (action.type === 'sell') {
        // Si un depósito se vende lleno, el excedente sigue disponible para procesar.
        next.cash += refund(machine)
        next.stock += machine.cargo
        if (machine.kind === 'forest' && machine.due) {
          next.regrowth = [...next.regrowth, machine.due].sort((a, b) => a - b)
        }
        next.unloading = next.unloading.filter(id => id !== machine.id)
        next.machines = next.machines.filter(m => m !== machine)
      } else {
        const cost = upgradeCost(machine, action.attribute)
        if (!cost) return reject('Mejora no disponible')
        if (g.cash < cost) return funds(cost)
        next.cash -= cost
        machine.invested += cost
        machine[action.attribute]++
        if (machine.due && action.attribute === 'speed') {
          // Mantener la fracción de ciclo completada al cambiar de velocidad.
          const progress = (g.ms - machine.started) / (machine.due - machine.started)
          const duration = cycleTime(machine)
          machine.started = g.ms - Math.floor(duration * progress)
          machine.due = machine.started + duration
        }
      }
    }
  }
  schedule(next, next.ms)
  return { game: next }
}
