import {
  costs, intervalMs, phaseLength, zones, clusterCount, maxLevel, maxUpgrade, manualLimit,
  processingTime, woodCooldown, cycleTime, usableSlot, stockLimit, maxRefinery,
  type Game, type Project,
} from '../domain/game'

export interface Save {
  edition: 'expedition'
  schema: 3
  balance: 3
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
  if (!isCount(g.level, maxLevel) || !g.level || !isCount(g.earned) ||
      !isCount(g.cash, g.earned) || !isCount(g.nextMachineId) || !g.nextMachineId) return false
  // El excedente de un depósito vendido puede superar temporalmente el límite de la balsa.
  if (!isCount(g.stock, 100 + 20 * 24 * maxUpgrade)) return false
  if (!Array.isArray(g.readyAt) || g.readyAt.length !== clusterCount ||
      g.readyAt.some(at => !isCount(at, g.ms + woodCooldown))) return false
  if (!isCount(g.processingQty, manualLimit(g)) || !isCount(g.processingUntil, g.ms + processingTime)) return false
  if (g.processingQty === 0 ? g.processingUntil !== 0 : g.processingUntil <= g.ms) return false
  if (!Array.isArray(g.machines) || g.machines.length > 21) return false
  const slots = new Set<number>()
  let spent = 0
  let lastId = 0
  for (const m of g.machines) {
    if (!m || !isCount(m.id) || m.id <= lastId || m.id >= g.nextMachineId) return false
    lastId = m.id
    if (!usableSlot(g, m.slot, m.kind) || slots.has(m.slot)) return false
    slots.add(m.slot)
    if (!['crane', 'mill', 'depot'].includes(m.kind) || !isCount(m.invested, g.earned) ||
        !m.invested || !isCount(m.capacity, maxUpgrade) || !m.capacity ||
        !isCount(m.speed, maxUpgrade) || !m.speed) return false
    spent += m.invested
    if (!isCount(m.started, g.ms) || !isCount(m.due, g.ms + cycleTime(m))) return false
    if (m.kind === 'depot' && (m.speed !== 1 || m.due !== 0)) return false
    if (m.due === 0) {
      if (m.started !== 0 || (m.kind === 'mill' && g.stock > 0) ||
          (m.kind === 'crane' && g.stock < stockLimit(g))) return false
    } else if (m.due <= g.ms || m.due - m.started !== cycleTime(m)) return false
  }
  if (spent + g.cash > g.earned || g.earned > g.produced * 35) return false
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
  if (o.D ? g.level < 2 : (o.E || g.trips > 0 || g.raw > 0)) return false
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

export function decode(input: unknown): Save {
  let s = input as Omit<Save,'schema'|'balance'> & {schema:number;balance:number}
  if (s && Number(s.schema) === 1) {
    throw new IncompatibleSave('Abre esta partida en el modo clásico. Tu expedición continúa intacta.')
  }
  if (s && (s.schema > 3 || s.balance > 3)) {
    throw new IncompatibleSave('La partida pertenece a una versión más reciente.')
  }
  if (s?.edition === 'expedition' && s.schema === 2 && s.balance === 2 &&
      Array.isArray(s.game?.machines) && Array.isArray(s.game.readyAt)) {
    const g = s.game
    const machines = g.machines.map(m => {
      if (!m?.due) return m
      const progress = (g.ms - m.started) / (m.due - m.started)
      const duration = cycleTime(m)
      const started = Math.max(0, g.ms - Math.floor(duration * progress))
      return {...m, started, due: started + duration}
    })
    s = {...s, schema:3, balance:3, game:{...g, machines, cranePad:false, grove:false, refinery:1, readyAt:[...g.readyAt,0]}}
  }
  if (!s || s.edition !== 'expedition' || s.schema !== 3 || s.balance !== 3 ||
      typeof s.id !== 'string' || s.id.length > 100 ||
      !isCount(s.at) || !isCount(s.revision) || !validGame(s.game)) {
    throw new Error('Partida dañada o incompatible.')
  }
  return {...s, schema:3, balance:3}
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
