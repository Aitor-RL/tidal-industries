export type Zone = 'A' | 'B'
export type Project = Zone | 'C' | 'D' | 'E' | 'F' | 'S' | 'T'
export type Reef = 'open' | 'queued' | 'resting' | 'done'
export const zones: Zone[] = ['A', 'B']
export const costs: Record<Project, number> = {
  D: 12, E: 36, S: 36, C: 36, T: 24, A: 96, B: 96, F: 108,
}
export const names: Record<Project, string> = {
  D: 'Robot recolector', E: 'Pasarela a Canal', S: 'Sonda de corriente',
  C: 'Cilindro doble', T: 'Turbina', A: 'Arrecife de Cala',
  B: 'Arrecife de Canal', F: 'Faro de relevo',
}
export const intervalMs = 5_000
export const phaseLength = 18
export const hopperLimit = 24
export const maxAbsenceMs = 8 * 60 * 60 * 1_000
export const other = (z: Zone): Zone => z === 'A' ? 'B' : 'A'

interface Statistics {
  ms: number
  produced: number
  trips: number
  autoTrips: number
}

export interface Game extends Statistics {
  owned: Record<Project, boolean>
  plates: number
  raw: number
  armed: boolean
  strong: Zone
  fixed: Zone
  follow: boolean
  module: 'S' | 'C' | null
  reefs: Record<Zone, Reef>
  left: number
  history: number[]
  victory: Statistics | null
}

export function newGame(): Game {
  return {
    ms: 0, plates: 0, raw: 0, armed: false,
    owned: { D: false, E: false, S: false, C: false, T: false, A: false, B: false, F: false },
    reefs: { A: 'open', B: 'open' }, strong: 'A', fixed: 'A',
    module: null, follow: false, left: phaseLength,
    history: [], produced: 0, trips: 0, autoTrips: 0, victory: null,
  }
}

export function requirement(g: Game, id: Project): string | null {
  const o = g.owned
  if (o[id]) {
    if ((id === 'A' || id === 'B') && g.reefs[id] !== 'done') {
      return g.reefs[id] === 'queued' ? 'Obra reservada' : 'Zona en reposo'
    }
    return 'Proyecto completado'
  }
  switch (id) {
    case 'D': return null
    case 'E': return o.D ? null : 'Necesitas el robot recolector'
    case 'S':
    case 'C': return o.E ? null : 'Construye la pasarela a Canal'
    case 'T': return o.S && o.C ? null : 'Instala la sonda y el cilindro'
    case 'A':
    case 'B': {
      if (!o.S && !o.C) return 'Instala la sonda o el cilindro'
      const state = g.reefs[other(id)]
      return state === 'queued' || state === 'resting' ? 'Espera a que termine el otro arrecife' : null
    }
    case 'F':
      if (!o.T) return 'Instala la turbina'
      return zones.every(z => g.reefs[z] === 'done') ? null : 'Restaura ambos arrecifes'
  }
}

export function missing(g: Game, id: Project) {
  const need = costs[id] - g.plates
  return requirement(g, id) ?? (need > 0 ? (need === 1 ? 'Falta 1 placa' : 'Faltan ' + need + ' placas') : null)
}

function production(g: Game) {
  const sonar = g.owned.T || g.module === 'S'
  const cylinder = g.owned.T || g.module === 'C'
  const diverted = g.reefs[g.strong] === 'resting'
  const tracking = sonar && g.follow && !diverted
  const route = diverted ? other(g.strong) : tracking ? g.strong : g.fixed
  const passive = g.reefs[other(route)] === 'done' ? 1 : 0
  const offer = !g.owned.D ? (g.armed ? 2 : 0)
    : !g.owned.E ? 2 : (route === g.strong ? 3 : 1) + passive
  return { route, tracking, diverted, sonar, cylinder, offer, passive, capacity: cylinder ? 3 : 2 }
}

export function view(g: Game) {
  const flow = production(g)
  const reason = !g.owned.D ? 'Recogida manual'
    : !g.owned.E ? 'Ruta a la dársena'
    : flow.diverted ? 'Desvío por reposo del arrecife'
    : flow.tracking ? 'Seguimiento de la corriente fuerte' : 'Destino fijo'
  return {
    ...flow, reason,
    power: 1 + Number(g.owned.D) + Number(flow.sonar) + Number(flow.cylinder),
    maxPower: g.owned.T ? 4 : 3,
    phaseMs: g.left * intervalMs - g.ms % intervalMs,
    cycleMs: intervalMs - g.ms % intervalMs,
    rate: g.history.reduce((total, count) => total + count, 0),
  }
}

export type Command =
  | { type: 'cast' }
  | { type: 'buy'; id: Project }
  | { type: 'route'; zone: Zone | 'auto' }
  | { type: 'module'; next: 'S' | 'C' }

export function command(g: Game, action: Command): { game: Game; error?: string } {
  const reject = (error: string) => ({ game: g, error })
  switch (action.type) {
    case 'cast':
      if (g.owned.D) return reject('El robot ya recoge por ti')
      return { game: g.armed ? g : { ...g, armed: true } }
    case 'route':
      if (!g.owned.E) return reject('Construye la pasarela para elegir destino')
      if (action.zone === 'auto') {
        return production(g).sonar ? { game: { ...g, follow: true } } : reject('Activa la sonda')
      }
      return { game: { ...g, fixed: action.zone, follow: false } }
    case 'module':
      if (g.owned.T) return reject('La turbina alimenta ambas mejoras')
      if (!g.owned[action.next]) return reject('Instala primero esta mejora')
      if (g.module === action.next) return { game: g }
      return { game: { ...g, module: action.next, follow: action.next === 'S' } }
    case 'buy': {
      const id = action.id
      const why = missing(g, id)
      if (why) return reject(why)
      const game = { ...g, plates: g.plates - costs[id], owned: { ...g.owned, [id]: true } }
      if (id === 'D') game.armed = false
      if ((id === 'S' || id === 'C') && !g.module) {
        game.module = id
        game.follow = id === 'S'
      }
      if (id === 'T') {
        game.module = null
        game.follow = true
      }
      if (id === 'A' || id === 'B') game.reefs = { ...g.reefs, [id]: 'queued' }
      if (id === 'F') {
        const { ms, produced, trips, autoTrips } = g
        game.victory = { ms, produced, trips, autoTrips }
      }
      return { game }
    }
  }
}

// Trabaja solo sobre la copia creada por advance. La fase saliente siempre cobra el último viaje.
function settle(next: Game, held: boolean) {
  const { offer, capacity, tracking } = production(next)
  const loaded = Math.min(next.raw + offer, hopperLimit)
  const processed = Math.min(loaded, capacity)
  next.raw = loaded - processed
  next.plates += processed
  next.produced += processed
  next.armed = held && !next.owned.D
  next.history.push(processed)
  if (next.history.length > 12) next.history.shift()
  if (next.owned.D) next.trips++
  if (tracking) next.autoTrips++
  if (!next.owned.E || --next.left > 0) return
  next.left = phaseLength
  if (next.reefs[next.strong] === 'resting') next.reefs[next.strong] = 'done'
  next.strong = other(next.strong)
  if (next.reefs[next.strong] === 'queued') next.reefs[next.strong] = 'resting'
}

export function advance(g: Game, durationMs: number, held = false): Game {
  if (durationMs <= 0) return g
  const next = { ...g, ms: g.ms + durationMs }
  const count = Math.floor((g.ms % intervalMs + durationMs) / intervalMs)
  if (count === 0) return next
  next.reefs = { ...g.reefs }
  next.history = [...g.history]
  for (let i = 0; i < count; i++) settle(next, held)
  return next
}

// Compara únicamente la fase de reposo. Ambas variantes llegan a ella con la misma tolva.
export function forecast(g: Game, z: Zone) {
  const phaseMs = view(g).phaseMs
  const started = g.reefs[z] === 'resting'
  const waitMs = started ? 0 : phaseMs + (z === g.strong ? phaseLength * intervalMs : 0)
  const durationMs = started ? phaseMs : phaseLength * intervalMs
  const base = advance(g, waitMs)
  const output = (state: Reef) =>
    advance({ ...base, reefs: { ...base.reefs, [z]: state } }, durationMs).produced - base.produced
  return {
    waitMs, durationMs, withRest: output('resting'), withoutRest: output('open'),
    rawAtStart: base.raw,
  }
}
