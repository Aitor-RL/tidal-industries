import type { Game } from './game'

export type Kind = 'crane' | 'mill' | 'depot'
export type Attribute = 'speed' | 'capacity'
export interface Machine {
  id: number
  slot: number
  kind: Kind
  speed: number
  capacity: number
  started: number
  due: number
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
  cranePad: boolean
  grove: boolean
  refinery: number
}

export type FactoryCommand =
  | { type: 'pickup'; index: number }
  | { type: 'process' }
  | { type: 'expand' }
  | { type: 'install'; kind: Kind; slot: number }
  | { type: 'move'; id: number; slot: number }
  | { type: 'upgrade'; id: number; attribute: Attribute }
  | { type: 'sell'; id: number }
  | { type: 'coast'; project: CoastProject }

const levels = [
  { cols: 2, rows: 2, expand: 520, value: 5, storage: 18, manual: 6 },
  { cols: 3, rows: 2, expand: 2300, value: 6, storage: 28, manual: 8 },
  { cols: 3, rows: 3, expand: 9500, value: 7, storage: 40, manual: 12 },
  { cols: 4, rows: 3, expand: 42000, value: 8, storage: 56, manual: 16 },
  { cols: 4, rows: 4, expand: 180000, value: 9, storage: 76, manual: 20 },
  { cols: 5, rows: 4, expand: 0, value: 10, storage: 100, manual: 24 },
]
const clusters = [3, 2, 1, 2, 3, 1, 3, 2, 1, 2]
const basePrices: Record<Kind, number> = { crane: 60, mill: 165, depot: 95 }
export const padSlot = 20
export type CoastProject = 'pad' | 'grove' | 'refinery'
export const maxRefinery = 3
export const woodIndex = clusters.length
export const woodCooldown = 30_000
export const projectsPaused = true
export function coastCost(g: Factory, project: CoastProject) {
  if (project === 'pad') return g.cranePad ? 0 : 90
  if (project === 'grove') return g.grove ? 0 : 35
  return [240, 750, 2300][g.refinery - 1] ?? 0
}
export const maxLevel = levels.length
export const maxUpgrade = 10
export const pickupCooldown = 8_000
export const processingTime = 3_000
export const clusterCount = clusters.length + 1

export function newFactory(): Factory {
  return {
    cash: 0, earned: 0, stock: 0, level: 1, machines: [], nextMachineId: 1,
    readyAt: Array(clusterCount).fill(0), processingUntil: 0, processingQty: 0,
    cranePad: false, grove: false, refinery: 1,
  }
}

export function grid(level: number) {
  const { rows, cols } = levels[level - 1]
  return { rows, cols }
}

export function validSlot(level: number, slot: number) {
  const { rows, cols } = grid(level)
  return Number.isInteger(slot) && slot >= 0 && slot < rows * 5 && slot % 5 < cols
}

export const pickupAmount = (index: number) => index === woodIndex ? 4 : clusters[index] ?? 0
export const expansionCost = (g: Factory) => levels[g.level - 1].expand
export const unitValue = (g: Factory) => levels[g.level - 1].value + g.refinery - 1
export const manualLimit = (g: Factory) => levels[g.level - 1].manual + (g.refinery - 1) * 2
export const usableSlot = (g: Factory, slot: number, kind: Kind) =>
  slot === padSlot ? g.cranePad && kind === 'crane' : validSlot(g.level, slot)

export function price(g: Factory, kind: Kind) {
  const count = g.machines.filter(m => m.kind === kind).length
  return Math.ceil(basePrices[kind] * 1.85 ** count / 5) * 5
}

export function upgradeCost(m: Machine, attribute: Attribute) {
  if (m[attribute] >= maxUpgrade || (m.kind === 'depot' && attribute === 'speed')) return 0
  const factor = attribute === 'capacity' ? 0.75 : 0.6
  return Math.ceil(basePrices[m.kind] * factor * 1.95 ** (m[attribute] - 1) / 5) * 5
}

export const cycleTime = (m: Machine) =>
  m.kind === 'depot' ? 0 : Math.round((m.kind === 'crane' ? 110 : 90) * 0.90 ** (m.speed - 1)) * 100

export function output(m: Machine) {
  if (m.kind === 'depot') return m.capacity * 24
  const base = m.kind === 'crane' ? 3 : 4
  return base + (m.capacity - 1)
}

export const stockLimit = (g: Factory) => g.machines.reduce(
  (total, machine) => total + (machine.kind === 'depot' ? output(machine) : 0),
  levels[g.level - 1].storage,
)

export const refund = (m: Machine) => Math.floor(m.invested * 0.7)

// Las máquinas que ya han iniciado un viaje conservan su carga potencial hasta
// la llegada. El material de una recicladora se descuenta solo al completar el ciclo.
function schedule(g: Game, time: number, limit: number) {
  for (const m of g.machines) {
    if (m.due || m.kind === 'depot') continue
    if (m.kind === 'crane' ? g.stock >= limit : !g.stock) continue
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

// Avance por eventos absolutos. Para tiempos iguales se entrega primero la
// palanca, después descargan las grúas y por último consumen las recicladoras.
// Cada tipo conserva orden de instalación aunque se muevan sus casillas.
export function advanceFactory(g: Game, end: number) {
  const limit = stockLimit(g)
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
      if (m.due !== at || m.kind !== 'crane') continue
      g.stock += Math.max(0, Math.min(output(m), limit - g.stock))
      m.due = m.started = 0
    }
    for (const m of g.machines) {
      if (m.due !== at || m.kind !== 'mill') continue
      const amount = Math.min(g.stock, output(m))
      g.stock -= amount
      sellMaterial(g, amount)
      m.due = m.started = 0
    }
    schedule(g, at, limit)
  }
}

export function factoryCommand(g: Game, action: FactoryCommand): { game: Game; error?: string } {
  const reject = (error: string) => ({ game: g, error })
  const next = { ...g, machines: g.machines.map(m => ({ ...m })) }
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
      const free = stockLimit(g) - g.stock
      if (free <= 0) return reject('Almacén lleno. Procesa material para hacer espacio.')
      next.stock += Math.min(pickupAmount(i), free)
      next.readyAt = [...g.readyAt]
      next.readyAt[i] = g.ms + (i === woodIndex ? woodCooldown : pickupCooldown)
      break
    }
    case 'coast': {
      const cost = coastCost(g, action.project)
      if (!cost) return reject('Esta mejora ya está instalada')
      if (g.cash < cost) return funds(cost)
      next.cash -= cost
      if (action.project === 'pad') next.cranePad = true
      if (action.project === 'grove') {
        next.grove = true
        next.readyAt = [...g.readyAt]
        next.readyAt[woodIndex] = g.ms + woodCooldown
      }
      if (action.project === 'refinery') next.refinery++
      break
    }
    case 'process':
      if (g.processingUntil) return reject('Hay un lote en proceso')
      if (g.stock === 0) return reject('Recoge material antes de procesar')
      next.processingQty = Math.min(g.stock, manualLimit(g))
      next.processingUntil = g.ms + processingTime
      next.stock -= next.processingQty
      break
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
      next.machines.push({
        kind, slot, id: next.nextMachineId++, speed: 1, capacity: 1, started: 0, due: 0, invested: cost,
      })
      break
    }
    default: {
      const machine = next.machines.find(m => m.id === action.id)
      if (!machine) return reject('Esa máquina ya no está en la balsa')
      if (action.type === 'move') {
        machine.slot = action.slot
      } else if (action.type === 'sell') {
        // Si un depósito se vende lleno, el excedente sigue disponible para procesar.
        next.cash += refund(machine)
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
  schedule(next, next.ms, stockLimit(next))
  return { game: next }
}
