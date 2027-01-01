import {
  costs, intervalMs, phaseLength, zones, clusterCount, maxLevel, maxUpgrade, maxWorkers, output, pickupAmount, woodIndex,
  processingTime, woodCooldown, cycleTime, usableSlot, stockLimit, maxRefinery, startingCash, growthTime,
  type Game, type Project,
} from '../domain/game'
import { schedule } from '../domain/factory'

export interface Save {
  edition: 'expedition'
  schema: 4
  balance: 4
  id: string
  revision: number
  at: number
  game: Game
}

const projects = Object.keys(costs) as Project[]
const isCount = (n: unknown, limit = 1e14) =>
  typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= limit

function validFactory(g: Game) {
  if (typeof g.cranePad !== 'boolean' || typeof g.grove !== 'boolean' || !isCount(g.refinery,maxRefinery) || !g.refinery) return false
  if (!isCount(g.level, maxLevel) || (!g.level && g.cranePad) || !isCount(g.earned) ||
      !isCount(g.cash, g.earned + startingCash) || !isCount(g.nextMachineId) || !g.nextMachineId) return false
  // El excedente de una venta conserva también las cargas que ya estaban en proceso.
  if (!isCount(g.stock, 100 + 20 * 24 * maxUpgrade + 21 * (maxUpgrade + 1))) return false
  if (!Array.isArray(g.unloading) || g.unloading.length > 22 ||
      new Set(g.unloading).size !== g.unloading.length) return false
  if (!isCount(g.magnet) || (g.magnet === 0 ? g.magnetIndex !== -1 :
      !isCount(g.magnetIndex, woodIndex) || (g.magnetIndex === woodIndex && !g.grove) ||
      g.magnet > pickupAmount(g.magnetIndex))) return false
  if (!Array.isArray(g.readyAt) || g.readyAt.length !== clusterCount ||
      g.readyAt.some(at => !isCount(at, g.ms + woodCooldown))) return false
  // Los esquemas antiguos pueden tener una última tanda manual de hasta 30 uds.
  if (!isCount(g.processingQty, 30) || !isCount(g.processingUntil, g.ms + processingTime)) return false
  if (g.processingQty === 0 ? g.processingUntil !== 0 || g.stock > 0 : g.processingUntil <= g.ms) return false
  if (!Array.isArray(g.machines) || g.machines.length > 21) return false
  const pending = new Set<number>(g.magnet ? [0] : [])
  const slots = new Set<number>()
  let spent = 0
  let lastId = 0
  for (const m of g.machines) {
    if (!m || !isCount(m.id) || m.id <= lastId || m.id >= g.nextMachineId) return false
    lastId = m.id
    if (!usableSlot(g, m.slot, m.kind) || slots.has(m.slot)) return false
    slots.add(m.slot)
    if (!['crane', 'mill', 'depot', 'forest', 'house', 'road'].includes(m.kind) || !isCount(m.invested, g.earned + startingCash) ||
        !m.invested || !isCount(m.capacity, maxUpgrade) || !m.capacity ||
        !isCount(m.speed, maxUpgrade) || !m.speed || !isCount(m.workers, maxWorkers)) return false
    if (m.kind !== 'house' && m.workers) return false
    spent += m.invested
    if (!isCount(m.started, g.ms) || !isCount(m.due, g.ms + cycleTime(m)) || !isCount(m.cargo, output(m))) return false
    if ((m.kind === 'depot' || m.kind === 'house' || m.kind === 'road') && (m.speed !== 1 || m.due !== 0 || m.cargo)) return false
    if (m.kind === 'forest' && (m.speed !== 1 || m.capacity !== 1)) return false
    if (m.kind === 'mill' && Boolean(m.cargo) !== Boolean(m.due)) return false
    if ((m.kind === 'crane' || m.kind === 'forest') && m.cargo) {
      if (m.kind === 'crane' && m.due) return false
      pending.add(m.id)
    }
    if (m.due === 0) {
      if (m.started !== 0 || (m.kind === 'mill' && g.stock > 0)) return false
    } else if (m.due <= g.ms || m.due - m.started !== cycleTime(m)) return false
  }
  if (!Array.isArray(g.regrowth) || g.regrowth.some(at => !isCount(at, g.ms + growthTime))) return false
  if (pending.size !== g.unloading.length || !g.unloading.every(id => pending.has(id))) return false
  if (g.stock < stockLimit(g) && (pending.size || g.machines.some(m => m.kind === 'crane' && !m.due))) return false
  if (spent + g.cash > g.earned + startingCash || g.earned > g.produced * 35) return false
  return g.earned >= Math.max(0, g.produced - g.trips * 3) * 5
}

function validGame(g: Game): boolean {
  if (!g || !isCount(g.ms) || !isCount(g.raw, 24) || !isCount(g.plates) || !isCount(g.produced)) return false
  const cycles = Math.floor(g.ms / intervalMs)
  if (!isCount(g.trips, cycles) || !isCount(g.autoTrips, g.trips) || !validFactory(g)) return false
  if (!isCount(g.left, phaseLength) || !g.left || !zones.includes(g.strong) || !zones.includes(g.fixed)) return false
  if (g.armed !== false || typeof g.follow !== 'boolean') return false
  if (!Array.isArray(g.history) || g.history.length !== Math.min(cycles, 12) ||
      g.history.some(n => !isCount(n, 3))) return false
  const o = g.owned
  if (!o || !g.reefs || projects.some(id => typeof o[id] !== 'boolean')) return false
  const spent = projects.reduce((sum, id) => sum + (o[id] ? costs[id] : 0), 0)
  if (g.plates + spent !== g.produced) return false
  if (o.D ? g.level < 6 : (o.E || g.trips > 0 || g.raw > 0)) return false
  if (!o.E && (o.S || o.C || g.fixed !== 'A' || g.strong !== 'A' || g.left !== phaseLength)) return false
  if (o.T && !(o.S && o.C)) return false
  if ((o.S || o.C) && !o.T) {
    if ((g.module !== 'S' && g.module !== 'C') || !o[g.module]) return false
  } else if (g.module !== null) return false
  if (g.follow && !o.T && g.module !== 'S') return false
  if ((o.A || o.B) && !(o.S || o.C)) return false
  let busy = 0
  for (const z of zones) {
    const reef = g.reefs[z]
    if (!['open', 'queued', 'resting', 'done'].includes(reef) || o[z] !== (reef !== 'open')) return false
    if (reef === 'resting' && z !== g.strong) return false
    if (reef === 'resting' || reef === 'queued') busy++
  }
  if (busy > 1) return false
  const v = g.victory
  if (!o.F) return v === null
  return o.T && zones.every(z => g.reefs[z] === 'done') && !!v &&
    isCount(v.ms, g.ms) && isCount(v.produced, g.produced) && v.produced >= spent &&
    isCount(v.trips, g.trips) && isCount(v.autoTrips, Math.min(g.autoTrips, v.trips))
}

export class IncompatibleSave extends Error {}

// Las versiones 2 y 3 pagaban las refinadoras flotantes al final sin reservar
// material. Se aparta una sola vez ahora y se conserva la fracción del ciclo.
function migrateFactory(previous: Game, schema: 2 | 3): Game {
  const level = [0, 4, 6, 9, 12, 16, 20][previous.level]
  if (!level || !Array.isArray(previous.machines) || previous.machines.length > 21 ||
      !Array.isArray(previous.readyAt) || !isCount(previous.stock) || !isCount(previous.ms)) {
    throw new Error('Partida antigua dañada.')
  }
  const g: Game = {
    ...previous, level, magnet: 0, magnetIndex: -1, unloading: [],
    ...(schema === 2 ? { cranePad: false, grove: false, refinery: 1, readyAt: [...previous.readyAt, 0] } : {}),
  }
  if (!isCount(g.refinery, maxRefinery) || !g.refinery) throw new Error('Refinadora desconocida.')
  g.machines = previous.machines.map(old => {
    const m = { ...old, workers: old.workers ?? 0, cargo: 0 }
    if (!m.due) return m
    if (!isCount(m.started, g.ms) || !isCount(m.due) || m.due <= g.ms || m.kind === 'depot') {
      throw new Error('Ciclo de máquina dañado.')
    }
    if (m.kind === 'mill') {
      m.cargo = Math.min(g.stock, output(m))
      g.stock -= m.cargo
      if (!m.cargo) return { ...m, started: 0, due: 0 }
    }
    const progress = (g.ms - m.started) / (m.due - m.started)
    const duration = cycleTime(m)
    m.started = Math.max(0, g.ms - Math.floor(duration * progress))
    m.due = m.started + duration
    return m
  })
  schedule(g, g.ms)
  return g
}

export function decode(input: unknown): Save {
  let s = input as Omit<Save,'schema'|'balance'> & {schema:number;balance:number}
  if (s && Number(s.schema) === 1) {
    throw new IncompatibleSave('Abre esta partida en el modo clásico. Tu expedición continúa intacta.')
  }
  if (s && (s.schema > 4 || s.balance > 4)) {
    throw new IncompatibleSave('La partida pertenece a una versión más reciente.')
  }
  if (s?.edition === 'expedition' && (s.schema === 2 || s.schema === 3) && s.balance === s.schema) {
    s = {...s, schema: 4, balance: 4, game: migrateFactory(s.game, s.schema)}
  }
  if (!s || s.edition !== 'expedition' || s.schema !== 4 || s.balance !== 4 ||
      typeof s.id !== 'string' || s.id.length > 100 ||
      !isCount(s.at) || !isCount(s.revision) || !validGame(s.game)) {
    throw new Error('Partida dañada o incompatible.')
  }
  return {...s, schema:4, balance:4}
}

// La generación anterior se escribe en la misma transacción que la nueva.
// Al recuperarse de un fallo, la anterior siempre es la última que superó la validación.
export function openSaves(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('tidal-industries-expedition', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('saves')
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Almacenamiento ocupado'))
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close()
      resolve(request.result)
    }
  })
}

export function loadSaves(db: IDBDatabase): Promise<{ current: unknown; previous: unknown }> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('saves')
    const current = tx.objectStore('saves').get('current')
    const previous = tx.objectStore('saves').get('previous')
    tx.oncomplete = () => resolve({ current: current.result, previous: previous.result })
    tx.onabort = () => reject(tx.error)
  })
}

export function writeSave(db: IDBDatabase, save: Save, previous: Save | null): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('saves', 'readwrite')
    const store = tx.objectStore('saves')
    if (previous) store.put(previous, 'previous')
    store.put(save, 'current')
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error)
  })
}
