import { create } from 'zustand'
import { newGame, type Project, type Zone } from './domain/game'
import type { Input, Reply, Report, Request, Snapshot, Speed } from './worker/protocol'

interface GameStore extends Snapshot {
  report: Report | null
  notice: string | null
  cast(): void
  hold(held: boolean): void
  buy(id: Project): void
  setRoute(zone: Zone | 'auto'): void
  setModule(next: 'S' | 'C'): void
  setSpeed(speed: Speed): void
  reset(): void
  exportSave(): void
  importSave(file: File): void
  dismissReport(): void
  dismissNotice(): void
  retry(): void
}

let send: (action: Input) => void = () => {}
let retry: () => void = () => {}
let noticeTimer: number | undefined

function notify(text: string) {
  clearTimeout(noticeTimer)
  useGame.setState({ notice: text })
  noticeTimer = window.setTimeout(() => useGame.setState({ notice: null }), 4_000)
}

async function importSave(file: File) {
  if (file.size > 1_048_576) {
    notify('La partida no puede superar 1 MiB.')
    return
  }
  const session = send
  try {
    const text = await file.text()
    if (session === send) send({ type: 'import', text })
  } catch {
    notify('No se pudo leer el archivo.')
  }
}

function downloadSave(text: string) {
  const a = document.createElement('a')
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  a.href = url
  a.download = 'tidal-industries-' + new Date().toISOString().slice(0, 10) + '.json'
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

export const useGame = create<GameStore>(() => ({
  game: newGame(), speed: 1, status: 'loading', savedAt: null, warning: null,
  notice: null, report: null,
  cast: () => send({ type: 'cast' }),
  hold: held => send({ type: 'hold', held }),
  buy: id => send({ type: 'buy', id }),
  setRoute: zone => send({ type: 'route', zone }),
  setModule: next => send({ type: 'module', next }),
  setSpeed: speed => send({ type: 'speed', speed }),
  reset: () => send({ type: 'reset' }),
  exportSave: () => send({ type: 'export' }),
  importSave,
  dismissReport: () => useGame.setState({ report: null }),
  dismissNotice: () => useGame.setState({ notice: null }),
  retry: () => retry(),
}))

function createSession(temporary: boolean) {
  const worker = new Worker(new URL('./worker/simulation.ts', import.meta.url), { type: 'module' })
  let epoch = 0
  let revision = 0
  let seq = 0
  send = (action: Input) => {
    const message: Request = { protocol: 1, epoch, seq: ++seq, action }
    worker.postMessage(message)
  }

  worker.onmessage = ({ data }: MessageEvent<Reply>) => {
    if (data.protocol !== 1 || data.epoch < epoch || data.revision <= revision) return
    revision = data.revision
    epoch = data.epoch
    const { game, status, savedAt, speed, warning, report, notice, download } = data
    useGame.setState({
      game, status, savedAt, speed, warning,
      ...(report !== undefined ? { report } : {}),
    })
    if (notice) notify(notice)
    if (download) downloadSave(download)
  }
  worker.onerror = () => {
    useGame.setState({ status: 'error', warning: 'Se interrumpió la sesión. Vuelve a abrir la última partida guardada.' })
  }
  const visibility = () => send({ type: 'visibility', hidden: document.hidden })
  const onHide = () => send({ type: 'visibility', hidden: true })
  const onBlur = () => send({ type: 'hold', held: false })
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('pagehide', onHide)
  window.addEventListener('pageshow', visibility)
  window.addEventListener('blur', onBlur)
  send({ type: 'start', temporary, hidden: document.hidden })

  return () => {
    document.removeEventListener('visibilitychange', visibility)
    window.removeEventListener('pagehide', onHide)
    window.removeEventListener('pageshow', visibility)
    window.removeEventListener('blur', onBlur)
    worker.onmessage = null
    worker.onerror = null
    worker.terminate()
    send = () => {}
  }
}

export function startGame(): () => void {
  let disposed = false
  let stop: (() => void) | undefined
  let release: (() => void) | undefined

  function close() {
    stop?.()
    stop = undefined
    release?.()
    release = undefined
  }
  function open(temporary: boolean) {
    if (disposed) return
    try {
      stop = createSession(temporary)
    } catch {
      useGame.setState({ status: 'error', warning: 'No se ha podido iniciar la simulación local.' })
    }
  }
  async function connect() {
    close()
    useGame.setState({ status: 'loading', warning: null, report: null, notice: null })
    if (!navigator.locks) return open(true)
    try {
      await navigator.locks.request('tidal-industries:save', { ifAvailable: true }, lock => {
        if (disposed) return
        if (!lock) {
          useGame.setState({ status: 'locked', warning: 'La bahía está abierta en otra pestaña. Ciérrala y vuelve a intentarlo.' })
          return
        }
        open(false)
        return new Promise<void>(resolve => { release = resolve })
      })
    } catch {
      // Si no podemos adquirir la exclusión, nunca tocar la base local.
      open(true)
    }
  }

  retry = () => {
    const { status } = useGame.getState()
    if (status === 'ready') send({ type: 'save' })
    else if (status !== 'loading') void connect()
  }
  // React puede montar y desmontar inmediatamente el primer efecto en desarrollo.
  queueMicrotask(() => { if (!disposed) void connect() })
  return () => {
    disposed = true
    clearTimeout(noticeTimer)
    retry = () => {}
    close()
  }
}
