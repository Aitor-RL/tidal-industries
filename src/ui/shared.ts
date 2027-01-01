import { expansionCost, padSlot, type Game, type Project } from '../domain/game'
export const area={A:'Cala', B:'Canal'}
export const reefName={open:'Sin restaurar',queued:'Reservado',resting:'En reposo',done:'Restaurado'}
export const order:Project[]=['D','E','S','C','T','A','B','F']
export const details:Record<Project,string>={
  D:'Usa su propia prensa para fabricar placas en alta mar.',
  E:'Abre dos rutas con corrientes que cambian cada 90 s.',
  S:'Sigue la corriente fuerte de forma automática.',
  C:'La prensa transforma hasta 3 lotes por viaje.',
  T:'Añade 1 de energía para usar las dos mejoras a la vez.',
  A:'Deja descansar Cala una marea y activa su filtro.',
  B:'Protege Canal una marea y activa su filtro.',
  F:'Enciende la luz que guiará a los barcos de la bahía.'
}
export const fmt=(n:number)=>n.toLocaleString('es-ES')
export function duration(ms:number) {
  const s=Math.ceil(ms/1000)
  return [Math.floor(s/3600), Math.floor(s/60)%60,s%60].slice(s>=3600?0:1).map(n=>String(n).padStart(2,'0')).join(':')
}
export type Page='taller'|'mapa'|'diario'|'ajustes'|'fabrica'|'victoria'
export interface Prefs {low:boolean; reduced:boolean; muted:boolean; ambience:number; effects:number}
export function baseStatus(g: Game) {
  const free = g.level - g.machines.filter(m => m.slot !== padSlot).length
  const forest = g.machines.find(m => m.kind === 'forest' && !m.due && !m.cargo)
  if (forest) return { label: 'Árboles listos para talar', hint: 'Ver bosque', id: forest.id }
  if (free > 0) return {
    label: g.machines.length ? 'Construir en la base' : 'Elige qué construir',
    hint: free === 1 ? '1 parcela libre' : free + ' parcelas libres',
    id: 'shop' as const,
  }
  const cost = expansionCost(g)
  return { label: cost ? 'Amplía tu base' : 'Gestiona tu base', hint: cost ? 'Nueva parcela · ' + fmt(cost) + ' $' : 'Ver parcelas', id: 'raft' as const }
}
export function slotName(slot:number){return slot===padSlot?'Base costera':'ABCDE'[Math.floor(slot/5)]+(slot%5+1)}
export const percent=(n:number,d:number)=>Math.min(100,n/Math.max(1,d)*100)+'%'
