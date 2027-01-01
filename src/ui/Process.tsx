import { useState,useRef,type PointerEvent } from 'react'
import { ChevronsRight,Hand,Store } from 'lucide-react'
import { manualLimit, price, processingTime, stockLimit, unitValue, type Game } from '../domain/game'
import { percent } from './shared'
import { Art } from '../art'

export function Process({game:g,onProcess,onShop}:{game:Game;onProcess:()=>void;onShop:()=>void}){
  const [offset,setOffset]=useState(0)
  const drag=useRef<{id:number;start:number}|null>(null)
  const batch=g.processingQty||Math.min(g.stock,manualLimit(g))
  const value=batch*unitValue(g)
  const busy=g.processingUntil>g.ms
  const crane=g.machines.some(m=>m.kind==='crane')
  const shop=!crane&&g.cash>=price(g,'crane')
  const ready=g.stock>=stockLimit(g)
  const reset=()=>{drag.current=null;setOffset(0)}
  function slide(e:PointerEvent<HTMLButtonElement>){
    const d=drag.current
    if(!d||d.id!==e.pointerId)return
    const width=e.currentTarget.clientWidth-64
    const progress=Math.min(1,Math.max(0,(e.clientX-d.start)/width))
    setOffset(progress*width)
    if(progress>=.82){
      reset()
      if(!busy&&g.stock)onProcess()
    }
  }
  if(busy)return <div className="action">
    <div className="lever processing"><div className="fill" style={{width:percent(processingTime+g.ms-g.processingUntil,processingTime)}}/>
      <span>Procesando · {((g.processingUntil-g.ms)/1000).toFixed(1)} s</span>
    </div>
    <div className="hint">Venta +${value} · {batch} placas</div>
  </div>
  if(!g.stock&&shop)return <div className="action"><button className="lever shopReady" onClick={onShop}><Store/> Comprar grúa</button><div className="hint">Elige una casilla de la balsa</div></div>
  if(!g.stock)return <div className="action">
    <div className="how"><Hand size={25}/><span>Lleva residuos a la costa<br/>o a la balsa</span></div>
    <div className="hint">{crane?'Tus grúas siguen trabajando':'Arrastra un objeto o tócalo para recogerlo'}</div>
  </div>
  return <div className="action">
    <button className="lever" aria-label="Desliza para procesar, o pulsa Intro"
      onPointerDown={e=>{
        if(e.button!==0||drag.current)return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current={id:e.pointerId,start:e.clientX}
      }} onPointerMove={slide} onLostPointerCapture={reset} onPointerCancel={reset}
      onPointerUp={e=>{slide(e);reset()}} onClick={e=>{if(!e.detail)onProcess()}}>
      <span className="handle" style={{transform:'translateX('+offset+'px)'}}><ChevronsRight size={30}/></span>
      <span className="leverText" style={{opacity:Math.max(.15,1-offset/100)}}>Desliza para procesar</span>
    </button>
    <div className="hint">{ready?'Almacén lleno · ':''}{batch} uds. → +${value} y {batch} <Art name="plates" size={21}/></div>
  </div>
}
