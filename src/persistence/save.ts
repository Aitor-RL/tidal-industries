import { costs, intervalMs, phaseLength, zones, type Game, type Project } from '../domain/game'

export interface Save {
  schema: 1
  balance: 1
  id: string
  revision: number
  at: number
  game: Game
}

const projects = Object.keys(costs) as Project[]
const isCount = (n: unknown, limit = 1e14) =>
  typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= limit

function validGame(g: Game): boolean {
  if (!g || !isCount(g.ms) || !isCount(g.raw, 24) || !isCount(g.plates) || !isCount(g.produced)) return false
  const cycles = Math.floor(g.ms / intervalMs)
  if (!isCount(g.trips, cycles) || !isCount(g.autoTrips, g.trips) || g.produced > cycles * 3) return false
  if (!isCount(g.left, phaseLength) || !g.left || !zones.includes(g.strong) || !zones.includes(g.fixed)) return false
  if (typeof g.armed !== 'boolean' || typeof g.follow !== 'boolean') return false
  if (!Array.isArray(g.history) || g.history.length !== Math.min(cycles, 12) ||
      g.history.some(n => !isCount(n, 3))) return false
  const o = g.owned
  if (!o || !g.reefs || projects.some(id => typeof o[id] !== 'boolean')) return false
  const spent = projects.reduce((sum, id) => sum + (o[id] ? costs[id] : 0), 0)
  if (g.plates + spent !== g.produced) return false
  if (o.D ? g.armed : (o.E || g.trips > 0)) return false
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
  const s = input as Save
  if (s && (s.schema > 1 || s.balance > 1)) {
    throw new IncompatibleSave('La partida pertenece a una versión más reciente.')
  }
  if (!s || s.schema !== 1 || s.balance !== 1 || typeof s.id !== 'string' || s.id.length > 100 ||
      !isCount(s.at) || !isCount(s.revision) || !validGame(s.game)) {
    throw new Error('Partida dañada o incompatible.')
  }
  return s
}

// La generación anterior se escribe en la misma transacción que la nueva.
// Al recuperarse de un fallo, la anterior siempre es la última que superó la validación.
export function openSaves(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('tidal-industries', 1)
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
