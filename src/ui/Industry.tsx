import { useState, useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ArrowRight, ArrowUpRight, Boxes, ChevronRight, Container, Factory, Gauge, House, LayoutGrid, Move, Package, Plus, Route, Store, Trash2, TrendingUp, Trees } from 'lucide-react'
import type { Group } from 'three'
import { useGame } from '../store'
import { grid,landUnlocked,price,stockLimit,cycleTime,output,expansionCost,refund,upgradeCost,slotsFor,refineryBatch,refineryTime,unitValue,maxLevel,maxUpgrade,maxWorkers,padSlot,coastCost,woodIndex,pickupAmount,woodCooldown,type Machine,type Game,type Kind,type CoastProject } from '../domain/game'
import { MachineModel } from '../scene/Platform'
import { Dialog } from './Panels'
import { Forestry, Network } from './Forestry'
import { Art } from '../art'
import { fmt,percent,slotName } from './shared'

export { slotName }

export const types:Record<Kind,{name:string;icon:typeof Container;model:string;description:string}>={
  crane:{name:'Grúa',icon:Container,model:'Poseidón',description:'Recoge residuos del mar y los entrega en el depósito. Si está lleno, espera con la carga.'},
  mill:{name:'Refinadora',icon:Factory,model:'Neptuno',description:'Procesa material del depósito compartido en paralelo con la isla. Mejora su velocidad y capacidad por separado.'},
  depot:{name:'Almacén',icon:Boxes,model:'Atlas',description:'Guarda más residuos entre entregas. Deja espacio libre para que tus grúas sigan trabajando.'},
  forest:{name:'Bosque',icon:Trees,model:'Arboleda',description:'Produce madera cada 30 s. Tala a mano o automatiza con un trabajador y un camino desde A1.'},
  house:{name:'Casa',icon:House,model:'Cabaña',description:'Aloja hasta 3 trabajadores forestales. Conéctala por camino a A1 y a un bosque para talar en automático.'},
  road:{name:'Camino',icon:Route,model:'Calzada',description:'Une casas y bosques al puente de A1 para enviar la madera a la refinadora sin tocar nada.'}
}
const kinds:Kind[]=['crane','mill','depot','forest','house','road']
export const money=(n:number)=>'$'+fmt(n)
export type IndustryPage=
  | {tab:'shop';kind?:Kind;slot?:number}
  | {tab:'raft'}
  | {tab:'machine';id:number}
  | {tab:'coast';feature:CoastProject}
export type Placement={kind:Kind;moveId?:number}
interface Options {
  page:IndustryPage
  setPage:(page:IndustryPage)=>void
  close:()=>void
  place:(p:Placement)=>void
  reduced:boolean
}
function availableSlots(g:Game,kind:Kind){
  const slots=[...slotsFor(g.level)]
  if(g.cranePad&&kind==='crane')slots.push(padSlot)
  return slots.filter(slot=>!g.machines.some(m=>m.slot===slot))
}

function Model({kind,reduced}:{kind:Kind;reduced:boolean}){
  const root=useRef<Group>(null)
  useFrame(({clock})=>{
    if(root.current)root.current.rotation.y=reduced?0:Math.sin(clock.elapsedTime*.68)*.48
  })
  return <group ref={root} position={[kind==='crane'?.45:0,-1,0]}><MachineModel kind={kind} reduced={reduced}/></group>
}
function Preview({kind,reduced}:{kind:Kind;reduced:boolean}){
  return <div className="preview" aria-hidden="true">
    <Canvas orthographic camera={{position:[5,4,8],zoom:48,near:.1,far:40}} dpr={[1,1.35]} gl={{alpha:true,antialias:true}} frameloop={reduced?'demand':'always'}>
      <hemisphereLight args={['#fff9e8','#93d1e5',1.8]}/>
      <directionalLight position={[4,8,2]} intensity={2.2}/>
      <Model kind={kind} reduced={reduced}/>
    </Canvas>
    <div className="modelName">{types[kind].model}</div>
  </div>
}
function Money(){
  const cash=useGame(s=>s.game.cash)
  return <span className="cost"><Art name="cash" size={27}/>{money(cash)}</span>
}
function Throughput({game:g}:{game:Game}){
  const rate=(kind:Kind)=>g.machines.filter(m=>m.kind===kind).reduce((sum,m)=>sum+output(m)*60_000/cycleTime(m),0)
  const input=rate('crane'),capacity=rate('mill')+refineryBatch(g)*60_000/refineryTime(g)
  const warning=g.magnet||g.stock>=stockLimit(g)?'Hay carga en espera. Amplía el depósito o mejora la velocidad de refinado.':
    !input?'Arrastra residuos hasta la refinadora de la isla. Una grúa automatiza la recogida.':
    input>capacity?'El depósito tenderá a llenarse. Mejora la refinadora o instala otra.':
    input<capacity?'Hay capacidad libre. Recoge a mano o incorpora más grúas.':
    'Las grúas pueden mantener las refinadoras en marcha.'
  return <section className="throughput">
    <h3>Producción por minuto</h3>
    <div className="stats">
      <span>Recogida<b>{fmt(Math.round(input))} uds.</b></span>
      <span>Refinado<b>{fmt(Math.round(capacity))} uds.</b></span>
      <span>Venta auto.<b>{money(Math.floor(Math.min(input,capacity)*unitValue(g)))}</b></span>
    </div>
    <p>{warning}</p>
    <small>Capacidad teórica sin trabajo manual. El espacio y los tiempos de descarga pueden reducir la venta.</small>
  </section>
}

function Catalog({page,setPage,place,close,reduced}:Options&{page:Extract<IndustryPage,{tab:'shop'}>}){
  const {game:g,dispatch}=useGame()
  const {slot}=page
  const kind:Kind=page.kind??'crane'
  const cost=price(g,kind),d=types[kind]
  const free=availableSlots(g,kind)
  const available=free.length
  const template:Machine={kind,speed:1,capacity:1,workers:0,id:0,slot:0,started:0,due:0,cargo:0,invested:cost}
  const installed=g.machines.filter(m=>m.kind===kind).length
  function purchase(){
    if(!available)return setPage({tab:'raft'})
    if(slot===undefined&&available>1)return place({kind})
    dispatch({type:'install',slot:slot??free[0],kind})
    close()
  }
  return <>
    <div className="line"><strong>{slot!==undefined?'Casilla '+slotName(slot):available+' huecos libres'}</strong><Money/></div>
    <div className="tabs shopKinds">
      {kinds.filter(k=>slot!==padSlot||k==='crane').map(k=>{const Icon=types[k].icon
        return <button key={k} aria-pressed={kind===k} onClick={()=>setPage({...page,kind:k})}>
          <Icon size={23}/>{types[k].name}<small>{money(price(g,k))}</small>
        </button>
      })}
    </div>
    <Preview kind={kind} reduced={reduced}/>
    <div className="line"><h3>{d.name} {d.model}</h3><span className="tag">×{installed}</span></div>
    <p>{d.description}</p>
    <div className="stats">
      {kind==='house'?<span>Plazas<b>{maxWorkers}</b></span>:
        kind==='road'?<span>Conexión<b>En red</b></span>:
        <span>{kind==='forest'?'Madera':'Capacidad'}<b>{output(template)} uds.</b></span>}
      {(kind==='crane'||kind==='mill'||kind==='forest')&&<span>{kind==='forest'?'Rebrote':'Ciclo'}<b>{cycleTime(template)/1000} s</b></span>}
      <span>Espacio<b>1 casilla</b></span>
    </div>
    <button className="primary" onClick={purchase} disabled={!!available&&g.cash<cost}>
      {!available?'Ampliar o reorganizar':g.cash<cost?'Faltan '+money(cost-g.cash):
        (slot!==undefined?'Comprar en '+slotName(slot):available===1?'Comprar en '+slotName(free[0]):'Elegir casilla')+' · '+money(cost)}
    </button>
    <div className="links">
      <button onClick={()=>setPage({tab:'raft'})}><LayoutGrid size={16}/>Mi muelle</button>
      <button onClick={()=>setPage({tab:'coast',feature:'refinery'})}><Trees size={18}/>Isla</button>
    </div>
  </>
}

function Raft({setPage,close}:Options){
  const {game:g,dispatch}=useGame()
  const slots=slotsFor(g.level)
  const cost=expansionCost(g)
  const next={...g,level:Math.min(g.level+1,maxLevel)}
  const nextSlots=slotsFor(next.level)
  const machines=useMemo(()=>new Map(g.machines.map(m=>[m.slot,m])),[g.machines])
  return <>
    <div className="line"><strong>{g.level?g.level+' de '+maxLevel+' casillas':'Tu primer muelle'}</strong><Money/></div>
    <div className="blueprint">
      <div className="line"><span>{g.level?'Plano de cubierta':'Primera casilla'}</span><span>{cost>0?money(cost):'Completo'}</span></div>
      <div className="layoutGrid" style={{gridTemplateColumns:'repeat('+grid(next.level).cols+',1fr)'}}>
        {nextSlots.map(slot=>{
          const m=machines.get(slot)
          const locked=!slots.includes(slot)
          const Icon=m?types[m.kind].icon:Plus
          return <button key={slot} className={locked?'future':m?'installed':''}
            style={{gridColumn:slot%5+1,gridRow:Math.floor(slot/5)+1}}
            title={slotName(slot)+' · '+(locked?'Ampliación':m?types[m.kind].name:'Libre')}
            disabled={locked} onClick={()=>setPage(m?{tab:'machine',id:m.id}:{tab:'shop',kind:'crane',slot})}>
              <Icon size={19}/><small>{slotName(slot)}</small>
          </button>
        })}
      </div>
      <small>{slots.length?g.machines.filter(m=>m.slot!==padSlot).length+' / '+slots.length+' ocupadas · ':''}{cost>0?'En amarillo, próxima ampliación':'Muelle completo'}</small>
    </div>
    {cost>0?<><p>{g.level?'Añade una casilla para instalar otra máquina. Conservas las máquinas y sus mejoras.':'Construye tu primera casilla junto a la isla. Toca el signo + para elegir una máquina. La primera grúa cuesta '+money(price(g,'crane'))+'.'}</p>
    <div className="bar"><i style={{width:percent(g.cash,cost)}}/></div>
    <button className="primary" disabled={g.cash<cost} onClick={()=>{dispatch({type:'expand'});close()}}><ArrowUpRight size={21}/>{g.level?'Ampliar':'Construir muelle'} · {money(cost)}</button>
    {g.cash<cost&&<p>Faltan {money(cost-g.cash)} para comprar esta casilla.</p>}</>:<div className="box">Tu plataforma tiene todas las ampliaciones.</div>}
    <Throughput game={g}/>
    {(g.machines.some(m=>m.kind==='forest'||m.kind==='house'||m.kind==='road'))&&<Network game={g}/>}
    {!!g.machines.length&&<h3>Maquinaria</h3>}
    {g.machines.map(m=>{const Icon=types[m.kind].icon
      return <button className="project" key={m.id} onClick={()=>setPage({tab:'machine',id:m.id})}><Icon/>
        <span className="grow">{types[m.kind].name} #{m.id}</span>{slotName(m.slot)}<ChevronRight size={16}/></button>})}
    {g.level>0&&<button className="secondary" onClick={()=>setPage({tab:'shop',kind:'crane'})}><Store size={19}/>Ver tienda</button>}
  </>
}

function Upgrades({page,setPage,place,close,reduced}:Options&{page:Extract<IndustryPage,{tab:'machine'}>}){
  const {game:g,dispatch}=useGame()
  const [sale,setSale]=useState(false)
  const m=g.machines.find(m=>m.id===page.id)
  if(!m)return <button className="secondary" onClick={close}>Volver</button>
  const amount=refund(m)
  const full=availableSlots(g,m.kind).length===0
  const depot=m.kind==='depot'
  const parcel=m.kind==='forest'||m.kind==='house'||m.kind==='road'
  const value=(machine:Machine,a:'capacity'|'speed')=>a==='speed'?cycleTime(machine)/1000+' s':output(machine)+' uds.'
  return <>
    <div className="line"><b>{types[m.kind].name} #{m.id} · {slotName(m.slot)}</b><Money/></div>
    <Preview kind={m.kind} reduced={reduced}/>
    {sale?<div className="box">
      <h3>¿Vender esta máquina?</h3>
      <p>Recuperas {money(amount)} y la casilla queda libre. Se pierden sus mejoras.</p>
      <button className="primary danger" onClick={()=>{dispatch({type:'sell',id:m.id});close()}}>Confirmar venta</button>
      <button className="secondary" onClick={()=>setSale(false)}>Conservar</button>
    </div>:<>
      {parcel?<Forestry machine={m} close={close}/>:<>
        {depot?<div className="box">Depósito compartido · {g.stock} / {stockLimit(g)}</div>:
          <div className="cycle">
            <div className="line"><strong>{!m.due?(m.kind==='mill'?'Sin material':m.cargo?'Esperando · '+m.cargo+' uds.':'Depósito lleno'):
              m.kind==='mill'?'Refinando':g.ms-m.started<(m.due-m.started)*.5?'Bajando gancho':'Subiendo carga'}</strong>
              <b>{m.due?(Math.max(0,m.due-g.ms)/1000).toFixed(1)+' s':'En espera'}</b>
            </div>
            <div className="bar"><i style={{width:m.due?percent(g.ms-m.started,m.due-m.started):'0%'}}/></div>
          </div>}
        {(['capacity','speed'] as const).map(attribute=>{
          if(depot&&attribute==='speed')return null
          const Icon=attribute==='speed'?Gauge:Package
          const cost=upgradeCost(m,attribute)
          const next={...m,[attribute]:m[attribute]+1}
          return <div className="boost" key={attribute}>
            <Icon size={22}/><div className="grow"><b>{attribute==='speed'?'Velocidad':'Capacidad'}</b> <small>Nv. {m[attribute]}/{maxUpgrade}</small>
              <span>{value(m,attribute)} {!!cost&&<><ArrowRight size={14}/>{value(next,attribute)}</>}</span>
            </div>
            <button disabled={!cost||g.cash<cost} onClick={()=>dispatch({type:'upgrade',id:m.id,attribute})}>
              {cost?<><TrendingUp size={17}/>{money(cost)}</>:'Máx.'}
            </button>
          </div>
        })}
      </>}
      <div className="tabs">
        <button onClick={()=>full?setPage({tab:'raft'}):place({kind:m.kind,moveId:m.id})}><Move size={17}/>{full?'Ver muelle':'Mover'}</button>
        <button onClick={()=>setSale(true)}><Trash2 size={16}/>Vender</button>
      </div>
      <button className="link" onClick={()=>setPage({tab:'raft'})}>← Gestión del muelle</button>
    </>}
  </>
}
const coastLabels={refinery:'Refinadora',grove:'Césped y árboles',pad:'Base para grúa'}
function CoastPanel({page,setPage}:Options&{page:Extract<IndustryPage,{tab:'coast'}>}){
  const {game:g,dispatch}=useGame()
  const {feature}=page
  const cost=coastCost(g,feature)
  const crane=g.machines.find(m=>m.slot===padSlot)
  const ready=g.grove&&g.readyAt[woodIndex]<=g.ms
  const seconds=Math.max(0,Math.ceil((g.readyAt[woodIndex]-g.ms)/1000))
  const next=cost&&feature==='refinery'?{...g,refinery:g.refinery+1}:g
  const coastAvailable=landUnlocked(g)
  const rate=(game:Game)=>Math.round(60_000*refineryBatch(game)/refineryTime(game))
  return <>
    <div className="line"><strong>Isla de Bahía Aguja</strong><Money/></div>
    {coastAvailable&&<div className="tabs shopKinds">
      {(['refinery','grove','pad'] as const).map(f=><button key={f} aria-pressed={feature===f}
        onClick={()=>setPage({tab:'coast',feature:f})}>{coastLabels[f]}</button>)}
    </div>}
    {feature==='refinery'?<div className="box">
      <h3><Factory size={21}/> Refinadora · nivel {g.refinery}</h3>
      <p>Acerca la carga al imán. La máquina procesa y vende cada lote automáticamente. Las refinadoras flotantes comparten el depósito.</p>
      <div className="stats">
        <span>Uds./min<b>{rate(g)}{cost>0&&' → '+rate(next)}</b></span>
        <span>Depósito<b>{stockLimit(g)}{cost>0&&' → '+stockLimit(next)}</b></span>
        <span>Venta/ud.<b>{money(unitValue(g))}{cost>0&&' → '+money(unitValue(next))}</b></span>
      </div>
      <div className="line"><strong>Depósito</strong>{g.stock} / {stockLimit(g)}</div>
      <div className="bar"><i style={{width:percent(g.stock,stockLimit(g))}}/></div>
      {g.magnet>0&&<p>El imán sostiene {g.magnet} uds. Se descargarán cuando haya espacio.</p>}
      {!cost&&<p>Has alcanzado el nivel máximo.</p>}
    </div>:feature==='grove'?<div className="box">
      <h3><Trees size={21}/> Parcela de césped</h3>
      <p>Planta árboles para recoger {pickupAmount(woodIndex)} unidades de madera de poda cada {woodCooldown/1000} s. Puedes llevarla a la refinadora con los residuos.</p>
      {g.grove&&<button className="secondary" disabled={!ready||g.magnet>0}
        onClick={()=>dispatch({type:'pickup',index:woodIndex})}>{ready?'Recoger la poda':'Próxima poda en '+seconds+' s'}</button>}
    </div>:<div className="box">
      <h3><Container size={21}/> Base costera</h3>
      <p>Instala o mueve una grúa a tierra para dejar una casilla libre en el muelle. La grúa se compra aparte.</p>
      {g.cranePad&&<button className="secondary" onClick={()=>setPage(crane?{tab:'machine',id:crane.id}:{tab:'shop',slot:padSlot,kind:'crane'})}>
        {crane?'Ver grúa costera':'Elegir una grúa'}
      </button>}
    </div>}
    {cost>0&&<button className="primary" disabled={g.cash<cost} onClick={()=>dispatch({type:'coast',project:feature})}>
      {feature==='refinery'?'Mejorar refinadora':feature==='grove'?'Plantar árboles':'Construir la base'} · {money(cost)}
    </button>}
  </>
}

export function Industry(props:Options){
  const p=props.page
  return <Dialog title={p.tab==='shop'?'Tienda':p.tab==='raft'?'Mi muelle':p.tab==='coast'?'Isla':'Mejoras'} close={props.close} side>
    {p.tab==='shop'?<Catalog {...props} page={p}/>:p.tab==='raft'?<Raft {...props}/>:p.tab==='coast'?<CoastPanel {...props} page={p}/>:<Upgrades {...props} key={p.id} page={p}/>}
  </Dialog>
}
