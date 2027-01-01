import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ChevronRight, FastForward, Focus, LayoutGrid, X, Store, MapPin, Minus, Plus, Settings, Volume2, VolumeX, Waves, CircleCheck } from 'lucide-react'
import '@fontsource-variable/nunito'
import './styles.css'
import { Art, type ArtName } from './art'
import { World, type FindDrop } from './scene/World'
import type { CoastFeature } from './scene/Coast'
import { startGame, useGame } from './store'
import { area,duration,fmt,goal,percent,type Page,type Prefs } from './ui/shared'
import { Dialog, Panel } from './ui/Panels'
import { unlockAudio,useSound } from './sound'
import { stockLimit, intervalMs, view,pickupAmount,price,expansionCost,padSlot,usableSlot,woodIndex,type Zone } from './domain/game'
import { Industry, types, money, type Placement, type IndustryPage } from './ui/Industry'
import { Process } from './ui/Process'
import './ui/industry.css'

function readPrefs(): Prefs {
  const defaults={low:matchMedia("(pointer:coarse)").matches,muted:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,ambience:.32,effects:.6}
  try{return {...defaults,...JSON.parse(localStorage.getItem('tidal.prefs')??'{}')}}
  catch{return defaults}
}

function Meter({label,name,amount,max,open}:{label:string;name:ArtName;amount:number;max?:number;open:()=>void}){
  return <button className="meter tile" onClick={open} aria-label={label+' '+amount+(max?' de '+max:'')}>
    <Art name={name} size={49}/><span><small>{label}</small><b title={fmt(amount)}>{name==='cash'?'$':''}{amount>=100000?Intl.NumberFormat('es',{notation:'compact',maximumFractionDigits:1}).format(amount):fmt(amount)}{max&&<em> / {max}</em>}</b></span>
  </button>
}

function ReturnReport(){
  const {report,dismissReport,game}=useGame()
  if(!report)return null
  return <Dialog title="De vuelta a la bahía" close={dismissReport}>
    <p>La estación trabajó durante {duration(report.elapsedMs)}.</p>
    <div className="stats"><span>Placas<b>+{fmt(report.plates)}</b></span><span>Ventas<b>+{money(report.earned)}</b></span><span>Residuos<b>{report.stockDelta>0?'+':''}{report.stockDelta}</b></span></div>
    {report.skippedMs>0&&<p>No se contabilizaron {duration(report.skippedMs)} por el límite de 8 horas.</p>}
    {report.restored.map(z=><p key={z}>{area[z]} se ha restaurado.</p>)}
    <p>{goal(game).label}</p>
    <button className="primary" onClick={dismissReport}>Continuar</button>
  </Dialog>
}

function Status(){
  const {status,warning,retry,reset,exportSave}=useGame()
  if(status==='ready')return null
  if(status==='loading')return <div className="loading"><img src="./wave.svg" width="82" alt=""/>Preparando la bahía…</div>
  return <Dialog title={status==='locked'?'Partida abierta':'No se pudo continuar'}>
    <p>{warning}</p>
    <button className="primary" onClick={retry}>Reintentar</button>
    {status==='error'&&<><button className="secondary" onClick={exportSave}>Descargar una copia</button>
      <button className="secondary red" onClick={()=>{if(window.confirm('¿Sustituir la partida guardada?'))reset()}}>Empezar de nuevo</button></>}
  </Dialog>
}

const menu=[
  ['mapa','map','Mapa'],
  ['diario','book','Diario']
] as const
const limitZoom=(z:number)=>Math.max(.85,Math.min(1.5,z))
type Drag={index:number;pointerId:number;x:number;y:number}
function App(){
  const s=useGame(), g=s.game, v=view(g)
  const [prefs,setPrefs]=useState(readPrefs)
  const [page,go]=useState<Page|null>(null)
  const [selected,select]=useState<Zone>('A')
  const [zoom,setZoom]=useState(1)
  const [failed,setFailure]=useState(false)
  const fail=useCallback(()=>setFailure(true),[])
  const [gain,setGain]=useState<{id:number;amount:number;type:'cash'|'raw'|'plates'}|null>(null)
  const [industry,setIndustry]=useState<IndustryPage|null>(null)
  const [placing,setPlacing]=useState<Placement|null>(null)
  const [drag,setDrag]=useState<Drag|null>(null)
  const dragged=useRef<Drag|null>(null)
  const [picked,setPicked]=useState<number|null>(null)
  const dropRef=useRef<FindDrop|null>(null)
  const lastDrop=useRef(-Infinity)
  const pinch=useRef<number|null>(null)
  const [tip,setTip]=useState('')
  const last=useRef(g)
  const modal=!!page||!!s.report||s.status!=='ready'||!!industry
  const openMap=(z:Zone)=>{if(!placing){select(z);go('mapa')}}
  const objective=goal(g)
  const canExpand=expansionCost(g)>0&&g.cash>=expansionCost(g)
  const amount=objective.shop?g.cash:g.plates
  const openShop=()=>{setPlacing(null);setIndustry({tab:'shop',kind:objective.shop==='mill'?'mill':'crane'})}
  const openCoast=(feature:CoastFeature='refinery')=>{setPlacing(null);setIndustry({tab:'coast',feature})}
  const openRaft=()=>{setPlacing(null);setIndustry({tab:'raft'})}
  const showGoal=()=>objective.shop==='raft'?openRaft():objective.shop==='coast'?openCoast():openShop()
  const zoomBy=(step:number)=>setZoom(z=>limitZoom(z+step))
  const onSlot=(slot:number)=>{
    if(modal||dragged.current||pinch.current!==null||performance.now()-lastDrop.current<350)return
    const machine=g.machines.find(m=>m.slot===slot)
    if(placing){
      if(!usableSlot(g,slot,placing.kind)){setTip('La base costera admite grúas');return}
      if(machine){setTip('Elige una casilla libre con el signo +');return}
      if(placing.moveId!==undefined)s.dispatch({type:'move',id:placing.moveId,slot})
      else s.dispatch({type:'install',slot,kind:placing.kind})
      setTip(placing.moveId?'Máquina reubicada':'Instalación completada')
      setPlacing(null)
      setZoom(1)
      return
    }
    setIndustry(machine?{tab:'machine',id:machine.id}:{tab:'shop',slot,kind:slot!==padSlot&&objective.shop==='mill'?'mill':'crane'})
  }
  const onGrab=(index:number,x:number,y:number,pointerId:number)=>{
    if(placing||modal||dragged.current||pinch.current!==null)return
    if(g.stock>=stockLimit(g)){setTip('Almacén lleno · Procesa una carga');return}
    setPicked(null)
    dragged.current={index,x,y,pointerId}
    setDrag(dragged.current)
    setTip('')
  }
  useEffect(()=>{
    const cancel=()=>{dragged.current=null;setDrag(null)}
    const move=(e:PointerEvent)=>{
      const d=dragged.current
      if(d&&d.pointerId===e.pointerId){
        if(e.pointerType==='mouse'&&e.buttons===0){cancel();return}
        setDrag({...d,x:e.clientX,y:e.clientY})
      }
    }
    const finish=(e:PointerEvent)=>{
      const d=dragged.current
      if(!d||d.pointerId!==e.pointerId)return
      lastDrop.current=performance.now()
      if(!modal&&dropRef.current?.(e.clientX,e.clientY)&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>5){
        s.dispatch({type:'pickup',index:d.index})
        setPicked(null)
      }else if(!modal){
        setPicked(d.index)
      }
      cancel()
    }
    window.addEventListener('pointermove',move)
    window.addEventListener('pointerup',finish)
    window.addEventListener('pointercancel',cancel)
    window.addEventListener('blur',cancel)
    return ()=>{
      window.removeEventListener('pointermove',move)
      window.removeEventListener('pointerup',finish)
      window.removeEventListener('pointercancel',cancel)
      window.removeEventListener('blur',cancel)
    }
  },[modal,g.level,zoom,s.dispatch])
  const storePicked=()=>{
    if(picked===null)return
    s.dispatch({type:'pickup',index:picked})
    setPicked(null)
    lastDrop.current=performance.now()
  }
  const activeDrop=drag?dropRef.current?.(drag.x,drag.y)??null:null
  useEffect(()=>{
    if(!tip)return
    const timer=window.setTimeout(()=>setTip(''),2200)
    return ()=>clearTimeout(timer)
  },[tip])
  useEffect(startGame,[])
  useSound(g,prefs.muted,prefs.ambience,prefs.effects)
  useEffect(()=>{try{localStorage.setItem('tidal.prefs',JSON.stringify(prefs))}catch{/* preferencias solo en memoria */}},[prefs])
  useEffect(()=>{
    const before=last.current
    last.current=g
    if(!before.victory&&g.victory&&before.owned.T)go('victoria')
    if(g.ms-before.ms<=intervalMs&&g.ms>=before.ms&&!s.report){
      const income=g.earned-before.earned
      const stock=g.stock-before.stock
      if(income>0)setGain({id:g.ms,amount:income,type:'cash'})
      else if(stock>0)setGain({id:g.ms,amount:stock,type:'raw'})
      else if(g.produced>before.produced)setGain({id:g.ms,amount:g.produced-before.produced,type:'plates'})
    }
  },[g,s.report])
  useEffect(()=>{
    if(!gain)return
    const id=window.setTimeout(()=>setGain(null),1100)
    return ()=>clearTimeout(id)
  },[gain])
  useEffect(()=>{
    const keys=(event:KeyboardEvent)=>{
      if(modal||event.altKey||event.metaKey||event.ctrlKey)return
      if(event.key==='Escape'){if(placing)setZoom(1);setPlacing(null);dragged.current=null;setDrag(null);setPicked(null)}
      if(!placing&&!event.repeat&&event.key.toLowerCase()==='r'){
        const {game,dispatch}=useGame.getState()
        const index=game.readyAt.findIndex((t,i)=>t<=game.ms&&(i!==woodIndex||game.grove))
        if(index!==-1)dispatch({type:'pickup',index})
      }
      if(!placing&&event.code==='Space'&&!(event.target instanceof HTMLButtonElement)){
        event.preventDefault()
        if(!event.repeat)s.dispatch({type:'process'})
      }
      if(event.key==='+'||event.key==='=')zoomBy(.1)
      if(event.key==='-')zoomBy(-.1)
      if(event.key==='0')setZoom(1)
    }
    window.addEventListener('keydown',keys)
    return ()=>window.removeEventListener('keydown',keys)
  },[modal,placing,s.dispatch])
  useEffect(()=>{
    const unlock=()=>unlockAudio()
    window.addEventListener('pointerdown',unlock)
    window.addEventListener('keydown',unlock)
    return ()=>{
      window.removeEventListener('pointerdown',unlock)
      window.removeEventListener('keydown',unlock)
    }
  },[])
  return <main className={prefs.reduced?'reduced':''}>
    <div className="sea" onClickCapture={e=>{
        if(performance.now()-lastDrop.current<350){e.stopPropagation();return}
        if(picked!==null&&dropRef.current?.(e.clientX,e.clientY)){
          e.stopPropagation()
          storePicked()
        }
      }} onWheel={e=>{if(!modal&&!drag&&!e.ctrlKey)zoomBy(-Math.sign(e.deltaY)*.08)}}
      onTouchStart={e=>{
        if(e.touches.length!==2)return
        const [a,b]=[e.touches[0],e.touches[1]]
        pinch.current=Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))/zoom
        dragged.current=null
        setDrag(null)
        setPicked(null)
      }}
      onTouchMove={e=>{
        if(!pinch.current||e.touches.length!==2)return
        const [a,b]=[e.touches[0],e.touches[1]]
        setZoom(limitZoom(Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinch.current))
      }}
      onTouchEnd={e=>{if(!e.touches.length)pinch.current=null}}
      onTouchCancel={()=>{pinch.current=null}}>
      {failed?<button className="no-gl" onClick={()=>setFailure(false)}>Recuperar la vista 3D · Se necesita WebGL 2</button>:
        <World key={String(prefs.low)} game={g} low={prefs.low} reduced={prefs.reduced} zoom={zoom} building={!!placing} onSlot={onSlot} onGrab={onGrab} dragging={drag?.index??null}
          dropRef={dropRef} activeDrop={activeDrop} onCoast={openCoast}
          onSelect={()=>{if(!placing&&!dragged.current)openRaft()}} onZone={openMap} onFailure={fail}/>}
    </div>
    <div className="brand">
      <div className="logo" role="img" aria-label="Tidal Industries"><img src="./wave.svg" alt=""/><div>TIDAL<span>INDUSTRIES</span></div></div>
      <div className="place"><MapPin size={16} fill="#ffcd52"/>Bahía Aguja</div>
    </div>
    <section className="resources" aria-label="Recursos">
      <Meter name="cash" label="Dinero" amount={g.cash} open={openShop}/>
      <Meter name="raw" label="Residuos" amount={g.stock} max={stockLimit(g)} open={openRaft}/>
      <Meter name="plates" label="Placas" amount={g.plates} open={()=>go('diario')}/>
    </section>
    <div className="tools">
      <button className="tile speed" title="Cambiar velocidad" aria-label={'Velocidad '+s.speed+' por uno. Cambiar velocidad'} onClick={()=>s.setSpeed(s.speed===1?2:s.speed===2?5:1)}><FastForward size={18} fill="currentColor"/>{s.speed}×</button>
      <button className="tile circle" title={prefs.muted?'Activar sonido':'Silenciar'} aria-label={prefs.muted?'Activar sonido':'Silenciar'} onClick={()=>setPrefs({...prefs,muted:!prefs.muted})}>{prefs.muted?<VolumeX/>:<Volume2/>}</button>
      <button className="tile circle" title="Ajustes" aria-label="Ajustes" onClick={()=>go('ajustes')}><Settings/></button>
    </div>
    {!placing&&<><nav aria-label="Estación">
      <button className="tile shortcut shopIcon" onClick={openShop}><Store size={33}/><span>Tienda</span>{(objective.shop==='crane'||objective.shop==='mill')&&amount>=objective.target&&<i className="dot">!</i>}</button>
      <button className="tile shortcut" onClick={openRaft}><LayoutGrid size={31}/><span>Balsa <b>{g.level}</b></span>{canExpand&&<i className="dot">!</i>}</button>
      <button className="tile shortcut" onClick={()=>openCoast()}><Waves size={31}/><span>Costa</span></button>
      {menu.map(([key,art,title])=><button key={key} className="tile shortcut" onClick={()=>key==='mapa'?openMap(v.route):go(key)}>
        <Art name={art} size={47}/><span>{title}</span>
      </button>)}
    </nav>
    <button className="goal tile" onClick={showGoal}>
      <span className="ribbon"><Art name="star" size={29}/> {g.victory&&!objective.shop?'MISIÓN COMPLETA':'OBJETIVO ACTUAL'}</span>
      <span className="mission">{objective.label}<ChevronRight size={19}/></span>
      {objective.target>0?<span className="row">
        <Art name={objective.shop?'cash':'plates'} size={28}/><span className="bar"><i style={{width:percent(amount,objective.target)}}/></span>
        <span>{fmt(Math.min(amount,objective.target))} <em>/ {fmt(objective.target)}</em></span>
      </span>:<span className="row"><CircleCheck size={19}/>Ver refinería</span>}
    </button>
    <Process game={g} onProcess={()=>s.dispatch({type:'process'})} onShop={showGoal}/>
    </>}
    {placing&&<div className="placement">
      <strong>{placing.moveId?'Mover':'Colocar'} · {types[placing.kind].name} {!placing.moveId&&money(price(g,placing.kind))}</strong>
      <span>Toca un hueco libre marcado con +</span>
      <button className="circle" aria-label="Cancelar" onClick={()=>{setPlacing(null);setZoom(1)}}><X/></button>
    </div>}
    {drag&&<div className="dragging">
      <div className={'drop '+(activeDrop?'inside':'')}>{activeDrop==='raft'?'Suelta en la balsa':activeDrop==='coast'?'Suelta en la costa':'Lleva la carga a tierra o a la balsa'}</div>
      <div className="picked" style={{left:drag.x,top:drag.y}}><Art name="raw" size={47}/>+{Math.max(0,Math.min(stockLimit(g)-g.stock,pickupAmount(drag.index)))}</div>
    </div>}
    {picked!==null&&!modal&&!placing&&<div className="selectedCargo tile">
      <button onClick={storePicked}>Guardar {picked===woodIndex?'madera':'residuos'}</button>
      <button aria-label="Cancelar recogida" onClick={()=>setPicked(null)}><X size={18}/></button>
    </div>}
    {gain&&<div className="gain" key={gain.id}>+{fmt(gain.amount)} <Art name={gain.type} size={38}/></div>}
    <div className="zoom">
      <button className="tile levelButton" onClick={openRaft}>Nv. {g.level} <LayoutGrid size={18}/></button>
      <div className="tile zoomset">
        <button aria-label="Alejar" disabled={zoom<=.85} onClick={()=>zoomBy(-.12)}><Minus/></button>
        <button aria-label="Restablecer encuadre" onClick={()=>setZoom(1)}><Focus size={21}/></button>
        <button aria-label="Acercar" disabled={zoom>=1.5} onClick={()=>zoomBy(.12)}><Plus/></button>
      </div>
    </div>
    {s.status==='ready'&&(s.warning||s.notice||tip)&&<button role="status" className="toast" onClick={()=>{if(s.warning)s.retry();else {s.dismissNotice();setTip('')}}}>{s.warning??s.notice??tip}</button>}
    {s.status!=='ready'?<Status/>:s.report?<ReturnReport/>:industry?<Industry key={industry.tab} page={industry} setPage={setIndustry} close={()=>setIndustry(null)} reduced={prefs.reduced} place={p=>{setIndustry(null);setPlacing(p);setZoom(1)}}/>:page&&<Panel key={page} page={page} zone={selected} go={go} prefs={prefs} setPrefs={setPrefs} close={()=>go(null)}/>}
  </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
