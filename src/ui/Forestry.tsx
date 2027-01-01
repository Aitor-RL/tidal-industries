import { Axe, Check, HardHat, House, Route, Trees, UserPlus } from 'lucide-react'
import {
  growthTime, hireCost, maxWorkers, roadConnected, roadRequirement, timberYield, unitValue,
  workerAssignments, type Game, type Machine,
} from '../domain/game'
import { useGame } from '../store'
import { fmt, percent, slotName } from './shared'

export function RouteExample() {
  return <div className="routeExample">
    <div className="routeMap" aria-label="Ejemplo de cuatro parcelas">
      <span className="routeStart"><Route size={16}/>A1</span>
      <span><House size={16}/>A2</span>
      <span><Trees size={16}/>B1</span>
      <span>+</span>
    </div>
    <div>
      <strong>Camino a la refinadora</strong>
      <p>Ejemplo de ruta con un solo tramo. Pon un camino en A1, la casa en A2 y el bosque en B1. Conecta por los lados.</p>
    </div>
  </div>
}

export function Network({game:g}:{game:Game}){
  const workers=g.machines.reduce((total,m)=>total+m.workers,0)
  const assigned=workerAssignments(g)
  const forests=g.machines.filter(m=>m.kind==='forest')
  return <section className="network">
    <h3><HardHat size={21}/> Trabajo forestal</h3>
    <div className="stats">
      <span>Trabajando<b>{assigned.length} / {workers}</b></span>
      <span>Bosques en red<b>{forests.filter(m=>roadConnected(g,m.slot)).length} / {forests.length}</b></span>
    </div>
    {assigned.length>0&&<p>Cada trabajador tala un bosque y envía la madera a la refinadora.</p>}
    {(!assigned.length||assigned.length<workers||assigned.length<forests.length)&&<RouteExample/>}
  </section>
}

export function Forestry({machine:m,close}:{machine:Machine;close:()=>void}){
  const {game:g,dispatch}=useGame()
  const assignments=workerAssignments(g)
  const connected=!roadRequirement(g,m.slot)
  const road=g.machines.find(part=>part.slot===0)
  const route=assignments.find(a=>a.forestId===m.id)
  const team=assignments.filter(a=>a.houseId===m.id)
  const cost=hireCost(m)
  const remaining=Math.max(0,m.due-g.ms)
  const info=roadRequirement(g,m.slot)
  return <>
    {m.kind==='forest'&&<>
      <div className="line"><strong>{m.cargo?'Esperando espacio':remaining?'Árboles creciendo':'Bosque listo'}</strong>
        <span>{m.cargo?m.cargo+' uds.':remaining?Math.ceil(remaining/1000)+' s':timberYield+' uds.'}</span>
      </div>
      <div className="bar"><i style={{width:percent(growthTime-remaining,growthTime)}}/></div>
      {route?<p className="routeState"><HardHat size={20}/> Tala automática · {route.path.map(slotName).join(' → ')} → Isla</p>:<>
        <button className="primary" disabled={!!remaining||!!m.cargo}
          onClick={()=>{dispatch({type:'chop',id:m.id});close()}}>
          <Axe size={21}/>{m.cargo?'Descargando madera':remaining?'Esperando el rebrote':'Talar · '+timberYield+' de madera'}
        </button>
        <p>La madera va al depósito. Al procesarla recibirás {fmt(timberYield*unitValue(g))} $. Los árboles vuelven a crecer en {growthTime/1000} s.</p>
        {connected&&<p>Para automatizar la tala necesitas un trabajador libre en una casa conectada.</p>}
      </>}
    </>}
    {m.kind==='house'&&<>
      <div className="line"><strong>Trabajadores · {m.workers}/{maxWorkers}</strong>
        <span className="crew">{Array.from({length:maxWorkers},(_,i)=>
          <HardHat size={23} key={i} className={i<m.workers?'hired':''}/>)}</span>
      </div>
      {team.map(a=><div key={a.forestId} className="routeState"><Check size={18}/> Bosque {slotName(a.path[0])} · tala automática</div>)}
      {m.workers>team.length&&<p>{m.workers-team.length} sin tarea. Conecta un bosque libre al camino de la isla.</p>}
      {m.workers<maxWorkers?<button className="primary" disabled={g.cash<cost}
        onClick={()=>dispatch({type:'hire',id:m.id})}><UserPlus size={20}/>
        {g.cash<cost?'Faltan '+fmt(cost-g.cash)+' $ para contratar':'Contratar · '+fmt(cost)+' $'}
      </button>:<p>La casa está completa.</p>}
      <p>Cada trabajador se ocupa de un bosque conectado. El contrato se paga una sola vez.</p>
    </>}
    {m.kind==='road'&&<p>Une el bosque y la casa al puente de A1. Los caminos contiguos se enlazan automáticamente por sus lados.</p>}
    <div className={'routeState'+(connected?'':' offline')}>
      <Route size={18}/>{connected?'Conexión con la isla activa':road&&road.kind!=='road'?'Mueve lo que hay en A1 y coloca allí un camino.':info}
    </div>
    {!connected&&<RouteExample/>}
  </>
}
