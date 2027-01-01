import { grid } from '../domain/game'
export { landUnlocked } from '../domain/game'
import { pitch } from './machines'

// Coordenadas de costa y oleaje en un plano donde +X apunta a la derecha.
export const bearing = Math.atan2(8, 12)
export const pierAngle = .7
export const coastTop = .67
export const deckX = .72
export const deckZ = .86
export const deckWorldX = Math.cos(bearing)*deckX + Math.sin(bearing)*deckZ
export const deckWorldZ = Math.cos(bearing)*deckZ - Math.sin(bearing)*deckX

export function raftSize(level: number) {
  const {cols, rows} = grid(level)
  return {width: cols * pitch + .8, depth: rows * pitch + .8}
}

export function seaScale(level: number) {
  const {width, depth} = raftSize(level)
  return Math.max(.9, (width * .83 + depth * .55) / 9.3)
}

export function island(level: number) {
  if (!level) return {x: -.6, z: -.68}
  // El extremo del puente debe alcanzar la banda izquierda de la cubierta
  // aunque la relación entre el tamaño del mar y el de las casillas cambie.
  const distance = 3.24 + raftSize(level).width / (2 * seaScale(level) * Math.sin(bearing + pierAngle))
  return { x: deckX - Math.sin(pierAngle)*distance, z: deckZ - Math.cos(pierAngle)*distance }
}

export function refineryPose(unlocked: boolean) {
  return unlocked ? {x:-1, z:.23, size:1} : {x:-.23, z:.14, size:1.28}
}
