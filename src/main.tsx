import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ChevronRight, FastForward, Focus, HelpCircle, MapPin, Minus, Plus, Settings, Volume2, VolumeX, Waves, CircleCheck } from 'lucide-react'
import '@fontsource-variable/nunito'
import './styles.css'
import { Art, type ArtName } from './art'
import { World } from './scene/World'
import { startGame, useGame } from './store'
import { area,choice,duration,fmt,goal,percent,type Page,type Prefs } from './ui/shared'
import { Dialog, Panel } from './ui/Panels'
import { unlockAudio,useSound } from './sound'
import { costs, forecast, hopperLimit, intervalMs, view,type Zone } from './domain/game'

function readPrefs(): Prefs {
  const defaults={low:false,muted:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,ambience:.32,effects:.6}
  try{return {...defaults,...JSON.parse(localStorage.getItem('tidal.prefs')??'{}')}}
  catch{return defaults}
}

function Meter({label,name,amount,max,open}:{label:string;name:ArtName;amount:number;max?:number;open:()=>void}){
  return <button className="meter tile" onClick={open} aria-label={label+' '+amount+(max?' de '+max:'')+'. Ver fábrica'}>
    <Art name={name} size={49}/><span><small>{label}</small><b>{fmt(amount)}{max&&<em> / {max}</em>}</b></span>
  </button>
}

function ReturnReport(){
  const {report,dismissReport,game}=useGame()
  if(!report)return null
  return <Dialog title="De vuelta a la bahía" close={dismissReport}>
    <p>La estación trabajó durante {duration(report.elapsedMs)}.</p>
    <div className="stats"><span>Placas<b>+{fmt(report.plates)}</b></span><span>Tolva<b>{report.rawDelta>0?'+':''}{report.rawDelta}</b></span></div>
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
  ['taller','hammer','Taller'],
  ['mapa','map','Mapa'],
  ['diario','book','Diario']
] as const
const limitZoom=(z:number)=>Math.max(.85,Math.min(1.5,z))
function App(){
  const s=useGame(), g=s.game, v=view(g)
  const [prefs,setPrefs]=useState(readPrefs)
  const [page,go]=useState<Page|null>(null)
  const [selected,select]=useState<Zone>('A')
  const [zoom,setZoom]=useState(1)
  const [failed,setFailure]=useState(false)
  const fail=useCallback(()=>setFailure(true),[])
  const [gain,setGain]=useState<{id:number;amount:number}|null>(null)
  const last=useRef(g)
  const held=useRef(false)
  const modal=!!page||!!s.report||s.status!=='ready'
  const openMap=(z:Zone)=>{select(z);go('mapa')}
  const factory=()=>go('fabrica')
  const objective=goal(g)
  const next=choice(g)
  const canBuild=!!next&&g.plates>=costs[next]
  const robotReady=canBuild&&!g.owned.D
  const working=g.owned.D||g.armed
  const showGoal=()=>objective.pending?openMap(objective.pending):go(g.victory?'victoria':'taller')
  const castStart=()=>{if(!held.current){held.current=true;s.hold(true)}}
  const castEnd=()=>{if(held.current){held.current=false;s.hold(false)}}
  const zoomBy=(step:number)=>setZoom(z=>limitZoom(z+step))
  useEffect(startGame,[])
  useSound(g,prefs.muted,prefs.ambience,prefs.effects)
  useEffect(()=>{try{localStorage.setItem('tidal.prefs',JSON.stringify(prefs))}catch{/* preferencias solo en memoria */}},[prefs])
  useEffect(()=>{
    const before=last.current
    last.current=g
    if(!before.victory&&g.victory&&before.owned.T)go('victoria')
    if(g.produced>before.produced&&g.ms-before.ms<=intervalMs&&g.ms>before.ms&&!s.report){
      setGain({id:g.ms,amount:g.produced-before.produced})
    }
  },[g,s.report])
  useEffect(()=>{
    if(!gain)return
    const id=window.setTimeout(()=>setGain(null),1100)
    return ()=>clearTimeout(id)
  },[gain])
  useEffect(()=>{
    if(modal||g.owned.D)castEnd()
    const keys=(event:KeyboardEvent)=>{
      if(modal||event.altKey||event.metaKey||event.ctrlKey)return
      if(event.code==='Space'&&!g.owned.D){
        if(event.target instanceof HTMLButtonElement&&!event.target.classList.contains('launch'))return
        event.preventDefault()
        if(!event.repeat)castStart()
      }
      if(event.key==='+'||event.key==='=')zoomBy(.1)
      if(event.key==='-')zoomBy(-.1)
      if(event.key==='0')setZoom(1)
    }
    const keyup=(e:KeyboardEvent)=>{if(e.code==='Space')castEnd()}
    window.addEventListener('keydown',keys)
    window.addEventListener('keyup',keyup)
    window.addEventListener('blur',castEnd)
    window.addEventListener('pointerup',castEnd)
    window.addEventListener('pointercancel',castEnd)
    return ()=>{
      window.removeEventListener('keydown',keys)
      window.removeEventListener('keyup',keyup)
      window.removeEventListener('blur',castEnd)
      window.removeEventListener('pointerup',castEnd)
      window.removeEventListener('pointercancel',castEnd)
    }
  },[modal,g.owned.D])
  useEffect(()=>{
    const unlock=()=>unlockAudio()
    const releaseOnHide=()=>{if(document.hidden)castEnd()}
    document.addEventListener('visibilitychange',releaseOnHide)
    window.addEventListener('pointerdown',unlock)
    window.addEventListener('keydown',unlock)
    return ()=>{
      document.removeEventListener('visibilitychange',releaseOnHide)
      window.removeEventListener('pointerdown',unlock)
      window.removeEventListener('keydown',unlock)
    }
  },[])
  return <main className={prefs.reduced?'reduced':''}>
    <div className="sea" onWheel={e=>{if(!modal&&!e.ctrlKey)zoomBy(-Math.sign(e.deltaY)*.08)}}>
      {failed?<button className="no-gl" onClick={()=>setFailure(false)}>Recuperar la vista 3D · Se necesita WebGL 2</button>:
        <World key={String(prefs.low)} game={g} low={prefs.low} reduced={prefs.reduced} zoom={zoom} onSelect={factory} onZone={openMap} onFailure={fail}/>}
    </div>
    <div className="brand">
      <div className="logo" role="img" aria-label="Tidal Industries"><img src="./wave.svg" alt=""/><div>TIDAL<span>INDUSTRIES</span></div></div>
      <div className="place"><MapPin size={16} fill="#ffcd52"/>Bahía Aguja</div>
    </div>
    <section className="resources" aria-label="Recursos">
      <Meter name="plates" label="Placas" amount={g.plates} open={factory}/>
      <Meter name="raw" label="Residuos" amount={g.raw} max={hopperLimit} open={factory}/>
      <Meter name="power" label="Energía" amount={v.power} max={v.maxPower} open={factory}/>
    </section>
    <div className="tools">
      <button className="tile speed" title="Cambiar velocidad" aria-label={'Velocidad '+s.speed+' por uno. Cambiar velocidad'} onClick={()=>s.setSpeed(s.speed===1?2:s.speed===2?5:1)}><FastForward size={18} fill="currentColor"/>{s.speed}×</button>
      <button className="tile circle" title={prefs.muted?'Activar sonido':'Silenciar'} aria-label={prefs.muted?'Activar sonido':'Silenciar'} onClick={()=>setPrefs({...prefs,muted:!prefs.muted})}>{prefs.muted?<VolumeX/>:<Volume2/>}</button>
      <button className="tile circle" title="Ajustes" aria-label="Ajustes" onClick={()=>go('ajustes')}><Settings/></button>
    </div>
    {g.owned.E&&<button className="current glass" onClick={()=>openMap(g.strong)}><Waves size={19}/>{area[g.strong]} · {duration(v.phaseMs)}</button>}
    <nav aria-label="Estación">
      {menu.map(([key,art,title])=><button key={key} className="tile shortcut" onClick={()=>key==='mapa'?openMap(v.route):go(key)}>
        <Art name={art} size={47}/><span>{title}</span>
        {key==='taller'&&canBuild&&<i className="dot">!</i>}
      </button>)}
    </nav>
    <button className="goal tile" onClick={showGoal}>
      <span className="ribbon"><Art name="star" size={29}/> {g.victory?'MISIÓN COMPLETA':'OBJETIVO ACTUAL'}</span>
      <span className="mission">{objective.label}<ChevronRight size={19}/></span>
      {objective.target>0?<span className="row">
        <Art name="plates" size={28}/><span className="bar"><i style={{width:percent(g.plates,objective.target)}}/></span>
        <span>{Math.min(g.plates,objective.target)} <em>/ {objective.target}</em></span>
      </span>:<span className="row"><CircleCheck size={19}/>{objective.pending?(g.reefs[objective.pending]==='resting'?'Reposo · '+duration(v.phaseMs):'Comienza en '+duration(forecast(g,objective.pending).waitMs)):'Ver resultados'}</span>}
    </button>
    {gain&&<div className="gain" key={gain.id}>+{gain.amount} <Art name="plates" size={40}/></div>}
    <div className="action">
      {robotReady?<button className="launch" onClick={()=>go('taller')}><Art name="robot" size={70}/>Construir robot</button>:
      g.owned.D?<button className="launch auto" onClick={canBuild?showGoal:()=>openMap(v.route)}>
        <Art name={canBuild?'hammer':'robot'} size={61}/>{canBuild?'Ir al taller':v.diverted?'Robot desviado':'Robot activo'}
        <span className="timer"><i style={{width:percent(intervalMs-v.cycleMs,intervalMs)}}/></span>
      </button>:
      <button className={'launch '+(g.armed?'busy':'')} onPointerDown={e=>{if(e.button===0){e.currentTarget.setPointerCapture(e.pointerId);castStart()}}}
        onLostPointerCapture={castEnd} onClick={e=>{if(!e.detail&&!g.armed)s.cast()}} onContextMenu={e=>e.preventDefault()}>
        <Art name="net" size={75}/>{g.armed?'Recogiendo…':'Lanzar red'}
        {g.armed&&<span className="timer"><i style={{width:percent(intervalMs-v.cycleMs,intervalMs)}}/></span>}
      </button>}
      <span className="hint">{robotReady?'Ya tienes las 12 placas':g.owned.D?(canBuild?'Hay proyectos disponibles':v.reason):working?'Próxima entrega en '+Math.ceil(v.cycleMs/1000)+' s':'Mantén pulsado para repetir'}</span>
    </div>
    <div className="zoom">
      <button className="tile circle help" title="Cómo jugar" aria-label="Cómo jugar" onClick={()=>go('diario')}><HelpCircle/></button>
      <div className="tile zoomset">
        <button aria-label="Alejar" disabled={zoom<=.85} onClick={()=>zoomBy(-.12)}><Minus/></button>
        <button aria-label="Restablecer encuadre" onClick={()=>setZoom(1)}><Focus size={21}/></button>
        <button aria-label="Acercar" disabled={zoom>=1.5} onClick={()=>zoomBy(.12)}><Plus/></button>
      </div>
    </div>
    {s.status==='ready'&&(s.warning||s.notice)&&<button role="status" className="toast" onClick={()=>s.warning?s.retry():s.dismissNotice()}>{s.warning??s.notice}</button>}
    {s.status!=='ready'?<Status/>:s.report?<ReturnReport/>:page&&<Panel key={page} page={page} zone={selected} go={go} prefs={prefs} setPrefs={setPrefs} close={()=>go(null)}/>}
  </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
