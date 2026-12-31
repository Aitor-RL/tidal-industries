import { costs, requirement, expansionCost, price, type Game, type Project, type Zone } from '../domain/game'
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
export const choice=(g:Game)=>order.find(id=>!requirement(g,id))
export function goal(g:Game){
  if(!g.machines.some(m=>m.kind==='crane'))return {label:'Compra tu primera grúa',target:price(g,'crane'),shop:'crane' as const}
  if(!g.machines.some(m=>m.kind==='mill'))return {label:'Automatiza el reciclaje',target:price(g,'mill'),shop:'mill' as const}
  if(g.level===1||(g.level<6&&g.victory))return {label:'Amplía la balsa al nivel '+(g.level+1),target:expansionCost(g),shop:'raft' as const}
  const next=choice(g)
  const pending=(['A','B'] as Zone[]).find(z=>['queued','resting'].includes(g.reefs[z]))
  if(!next)return {label:pending?'Recupera '+area[pending]:'¡Bahía restaurada!', target:0, pending}
  const labels={D:'Construye tu primer robot',E:'Abre la ruta a Canal',S:'Investiga una mejora',C:'Mejora la prensa',T:'Instala la turbina',A:'Restaura un arrecife',B:'Restaura Canal',F:'Enciende el faro'}
  return {label:labels[next],target:costs[next],pending:undefined}
}
export const percent=(n:number,d:number)=>Math.min(100,n/Math.max(1,d)*100)+'%'
