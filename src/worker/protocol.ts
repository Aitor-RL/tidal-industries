import type { Command, Game, Zone } from '../domain/game'

export type Speed = 1 | 2 | 5
export type GameStatus = 'loading' | 'ready' | 'locked' | 'error'
export type Input =
  | Command
  | { type: 'start'; temporary: boolean; hidden: boolean }
  | { type: 'visibility'; hidden: boolean }
  | { type: 'speed'; speed: Speed }
  | { type: 'export' | 'reset' | 'save' }
  | { type: 'import'; text: string }

export interface Request {
  protocol: 1
  epoch: number
  seq: number
  action: Input
}

export interface Report {
  elapsedMs: number
  skippedMs: number
  plates: number
  rawDelta: number
  earned: number
  stockDelta: number
  restored: Zone[]
}

export interface Snapshot {
  game: Game
  status: GameStatus
  speed: Speed
  savedAt: number | null
  warning: string | null
}

export interface Reply extends Snapshot {
  protocol: 1
  epoch: number
  revision: number
  notice?: string
  report?: Report | null
  download?: string
}
