import { advance, command, maxAbsenceMs, newGame, zones } from '../domain/game'
import { decode, IncompatibleSave, loadSaves, openSaves, writeSave, type Save } from '../persistence/save'
import type { GameStatus, Input, Reply, Report, Request, Speed } from './protocol'

let db: IDBDatabase | null = null
let saved: Save | null = null
let recovery: unknown
let game = newGame()
let status: GameStatus = 'loading'
let speed: Speed = 1
let held = false
let hidden = true
let warning: string | null = null
let report: Report | null | undefined
let notice: string | undefined
let download: string | undefined
let epoch = 0
let revision = 0
let sequence = 0
let id: string = crypto.randomUUID()
let anchor = Date.now()
let lastWall = anchor
const monotonic = () => Math.floor(performance.now())
let lastMono = monotonic()
let lastAttempt = lastMono
let timer: number | undefined

function publish() {
  const message: Reply = {
    protocol: 1, epoch, revision: ++revision, game, speed, status, warning, report, notice, download,
    savedAt: saved?.id === id ? saved.at : null,
  }
  self.postMessage(message)
  report = undefined
  notice = undefined
  download = undefined
}

function snapshot(): Save {
  return {
    schema: 1, balance: 1, id, revision: (saved?.revision ?? 0) + 1, at: anchor, game,
  }
}

async function save() {
  lastAttempt = monotonic()
  if (!db) return
  const next = snapshot()
  try {
    await writeSave(db, next, saved)
    saved = next
    warning = null
  } catch {
    warning = 'No se pudo guardar. Exporta la partida antes de cerrar o libera espacio y reintenta.'
  }
}

function resume(now: number) {
  held = false
  if (now < anchor) notice = 'El reloj ha retrocedido. Se conserva el progreso anterior.'
  const gap = Math.max(0, now - anchor)
  const elapsedMs = Math.min(maxAbsenceMs, gap)
  const before = game
  game = advance(game, elapsedMs)
  const restored = zones.filter(z => game.reefs[z] === 'done' && before.reefs[z] !== 'done')
  if (gap >= 60_000 || restored.length) {
    report = {
      elapsedMs, skippedMs: gap - elapsedMs, restored,
      plates: game.plates - before.plates, rawDelta: game.raw - before.raw,
    }
  }
  anchor = Math.max(now, anchor)
  lastWall = now
  lastMono = monotonic()
}

// Al suspenderse el equipo algunos relojes monotónicos se detienen.
// En ese caso se aplica el límite de ausencia sin multiplicar por la velocidad local.
function settleClock() {
  const now = Date.now()
  const mono = monotonic()
  if (now - lastWall >= 60_000 || mono - lastMono >= 60_000) {
    resume(now)
    return true
  }
  const before = game
  game = advance(game, (mono - lastMono) * speed, held)
  if (now < lastWall - 1_000) notice = 'El reloj ha retrocedido. Se conserva el progreso anterior.'
  lastWall = now
  anchor = Math.max(anchor, now)
  lastMono = mono
  return before.reefs.A !== game.reefs.A || before.reefs.B !== game.reefs.B ||
    (before.armed && !game.armed) || mono - lastAttempt >= 15_000
}

function selectGeneration(current: unknown, previous: unknown): Save | null {
  if (current === undefined && previous === undefined) return null
  recovery = { current, previous }
  try {
    return decode(current)
  } catch (error) {
    if (error instanceof IncompatibleSave) throw error
    const restored = decode(previous)
    notice = 'Se recuperó la copia del ' + new Date(restored.at).toLocaleString('es-ES')
    return restored
  }
}

async function start(temporary: boolean, background: boolean) {
  hidden = background
  if (!temporary) {
    try {
      db = await openSaves()
      const { current, previous } = await loadSaves(db)
      saved = selectGeneration(current, previous)
    } catch (error) {
      if (recovery) {
        status = 'error'
        warning = error instanceof IncompatibleSave ? error.message :
          'No se puede leer la partida. Descarga una copia antes de reiniciar.'
        return
      }
      db?.close()
      db = null
    }
  }
  if (!db) warning = 'Sesión temporal. El guardado local no está disponible. Exporta antes de salir.'
  if (saved) {
    game = saved.game
    id = saved.id
    anchor = saved.at
  } else {
    anchor = Date.now()
  }
  resume(Date.now())
  status = 'ready'
  await save()
}

async function replace(text?: string) {
  let replacement = newGame()
  if (text !== undefined) {
    try {
      replacement = decode(JSON.parse(text)).game
    } catch (error) {
      notice = error instanceof IncompatibleSave ? error.message :
        'El archivo no contiene una partida válida. No se ha modificado la actual.'
      return
    }
  }
  epoch++
  id = crypto.randomUUID()
  game = replacement
  report = null
  speed = 1
  held = false
  anchor = lastWall = Date.now()
  lastMono = monotonic()
  recovery = undefined
  status = 'ready'
  await save()
  notice = text === undefined ? 'Nueva partida' : 'Partida importada'
}

async function handle(action: Input) {
  if (action.type === 'start') {
    if (status === 'loading') await start(action.temporary, action.hidden)
    return
  }
  if (status === 'error') {
    if (action.type === 'export') download = JSON.stringify(recovery ?? snapshot())
    if (action.type === 'reset') await replace()
    return
  }
  if (status !== 'ready') return
  if (action.type === 'visibility') {
    if (action.hidden === hidden) return
    if (action.hidden) {
      settleClock()
      held = false
    } else {
      resume(Date.now())
    }
    hidden = action.hidden
    await save()
    return
  }

  if (hidden) return
  let mustSave = settleClock()
  switch (action.type) {
    case 'reset': return replace()
    case 'import': return replace(action.text)
    case 'export': download = JSON.stringify(snapshot()); break
    case 'save': mustSave = true; break
    case 'speed': speed = action.speed; break
    case 'hold':
      held = action.held && !game.owned.D
      if (held) {
        game = command(game, { type: 'cast' }).game
        mustSave = true
      }
      break
    default: {
      const result = command(game, action)
      if (result.error) notice = result.error
      if (game !== result.game) {
        game = result.game
        if (game.owned.D) held = false
        mustSave = true
      }
    }
  }
  if (mustSave) await save()
}

// Los comandos y los despertares comparten cola, incluso durante una transacción de IndexedDB.
let queue = Promise.resolve()
function schedule(request?: Request) {
  queue = queue.then(async () => {
    if (request) {
      if (request.protocol !== 1 || request.epoch !== epoch || request.seq <= sequence) return
      sequence = request.seq
      await handle(request.action)
    } else {
      if (hidden || status !== 'ready') return
      if (settleClock()) await save()
    }
    publish()
    if (!hidden && status === 'ready') {
      timer ??= setInterval(() => schedule(), 250)
    } else {
      clearInterval(timer)
      timer = undefined
    }
  }).catch(() => {
    status = 'error'
    warning = 'Se detuvo la simulación. Exporta la partida y vuelve a intentarlo.'
    clearInterval(timer)
    timer = undefined
    publish()
  })
}

self.onmessage = (event: MessageEvent<Request>) => schedule(event.data)
