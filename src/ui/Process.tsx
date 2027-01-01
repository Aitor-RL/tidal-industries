import { Trees, Factory, Hand, Magnet, X, PackageCheck } from 'lucide-react'
import { pickupAmount, refineryTime, stockLimit, unitValue, type Game } from '../domain/game'
import { percent } from './shared'

interface ProcessProps {
  game: Game
  dragging: number | null
  selected: number | null
  cancel: () => void
  onRefinery: () => void
}

// El estado del imán tiene prioridad sobre los avisos de compra.
export function Process({game:g,dragging,selected,cancel,onRefinery}:ProcessProps){
  const pending=dragging??selected
  const remaining=Math.max(0,g.processingUntil-g.ms)
  const waiting=g.unloading.length
  const stored=g.stock+' / '+stockLimit(g)
  const hint=g.magnet?'En espera · '+g.magnet+' uds.':waiting?'Entregas en espera · '+waiting:'Depósito · '+stored
  if(pending!==null)return <div className="action">
    <div className="how target">
      <Magnet size={26}/>
      <span>{dragging!==null?'Acerca la carga':'Toca la refinadora'}<small>{pickupAmount(pending)} uds. · destino en la isla</small></span>
      {selected!==null&&<button className="circle" aria-label="Cancelar recogida" onClick={cancel}><X/></button>}
    </div>
  </div>
  if(g.magnet||waiting)return <div className="action">
    <button className="how queued" onClick={onRefinery}>
      <PackageCheck size={26}/><span>{hint}<small>Descarga automática · {stored}</small></span>
    </button>
  </div>
  const growing=g.machines.filter(m=>m.kind==='forest'&&m.due).sort((a,b)=>a.due-b.due)[0]
  if(!remaining&&growing)return <div className="action">
    <div className="how"><Trees size={26}/><span>Rebrote en {Math.ceil((growing.due-g.ms)/1000)} s<small>También puedes recoger del mar</small></span></div>
  </div>
  if(!remaining)return <div className="action">
    <div className="how"><Hand size={26}/><span>Arrastra un residuo<small>Del mar a la refinadora</small></span></div>
  </div>
  return <div className="action">
    <button className="how running" onClick={onRefinery} aria-label="Abrir mejoras de la refinadora">
      <Factory size={25}/>
      <span>Refinando · {(remaining/1000).toFixed(1)} s<small>Venta +{g.processingQty*unitValue(g)} $ · {hint}</small></span>
      <i style={{width:percent(refineryTime(g)-remaining,refineryTime(g))}}/>
    </button>
  </div>
}
