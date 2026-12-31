import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X, Check, LockKeyhole, ChevronRight, RotateCcw, Upload, Download, Waves, CircleHelp, Anchor, Radio, Factory, Fish, TowerControl, Wind } from 'lucide-react'
import { Art } from '../art'
import { useGame } from '../store'
import { costs,names,requirement,missing,view,forecast,zones,other,hopperLimit,phaseLength,intervalMs,type Game,type Zone,type Project } from '../domain/game'
import { area,reefName,order,details,duration,fmt,percent,type Page,type Prefs } from './shared'

export function Dialog({title,close,children,side=false}:{title:string; close?:()=>void;children:ReactNode;side?:boolean}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const d=dialog.current!
    d.showModal()
    return ()=>d.close()
  },[])
  return <dialog ref={dialog} className={side?'side':''} aria-label={title} onCancel={e=>{e.preventDefault();close?.()}} onClick={e=>{
    if(e.target!==dialog.current)return
    const box=e.currentTarget.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close?.()
  }}>
    <header><h2>{title}</h2>{close&&<button className="circle" aria-label="Cerrar" onClick={close}><X size={21}/></button>}</header>
    <div className="body">{children}</div>
  </dialog>
}

function Symbol({id}:{id:Project}){
  if(id==='D')return <Art name="robot" size={49}/>
  const Svg=({E:Anchor,S:Radio,C:Factory,T:Wind,A:Fish,B:Fish,F:TowerControl})[id]
  return <div className={'symbol '+id}><Svg size={26} strokeWidth={2.5}/></div>
}

function ProjectCard({game:g,id,select}:{game:Game;id:Project;select:()=>void}){
  const req=requirement(g,id)
  const ready=!missing(g,id)
  const done=g.owned[id]
  return <button className={'project '+(done?'done':ready?'available':'')} onClick={select}>
    <Symbol id={id}/><div className="grow">
      <strong>{names[id]}</strong>
      <p>{done?(id==='A'||id==='B'?reefName[g.reefs[id]]:'Instalado'):details[id]}</p>
      {req&&!done&&<small className="lock"><LockKeyhole size={12}/>{req}</small>}
    </div>
    {done?<Check size={23}/>:<span className="cost"><Art name="plates" size={24}/>{costs[id]}</span>}
  </button>
}

function Reefs({g,z}:{g:Game;z:Zone}){
  const f=forecast(g,z)
  const state=g.reefs[z]
  if(state==='done')return <div className="box positive">Filtro activo · Aporta un lote adicional por viaje cuando el robot trabaja en la otra zona.</div>
  return <div className="box">
    <strong>{state==='resting'?'Reposo en curso':'Próximo reposo en '+duration(f.waitMs)}</strong>
    <p>Durante {duration(f.durationMs)} el robot trabajará en {area[other(z)]}. Después el arrecife filtrará un lote extra cuando el robot esté lejos.</p>
    {state!=='resting'&&<><div className="stats"><span>Tolva al iniciar<b>{f.rawAtStart}/{hopperLimit}</b></span><span>Con reposo<b>{f.withRest} placas</b></span><span>Sin reposo<b>{f.withoutRest} placas</b></span></div>
    <small>Previsión para esa marea si mantienes la ruta actual.</small></>}
  </div>
}

function Workshop({onClose,go}:{onClose:()=>void;go:(p:Page)=>void}){
  const {game:g,buy}=useGame()
  const [detail,show]=useState<Project|null>(null)
  if(detail){
    const id=detail,done=g.owned[id],reef=id==='A'||id==='B'
    const why=missing(g,id)
    return <>
      <button className="link" onClick={()=>show(null)}>← Todos los proyectos</button>
      <div className="hero"><Symbol id={id}/><h3>{names[id]}</h3><p>{details[id]}</p></div>
      {reef&&g.owned.E&&<Reefs g={g} z={id}/>}
      {id==='D'&&<p>Su ruta genera placas para proyectos. El dinero procede de las ventas de tu balsa.</p>}
      {(id==='S'||id==='C')&&!g.owned.T&&<p>La sonda y el cilindro comparten una toma. Puedes alternarlos en la fábrica hasta construir la turbina.</p>}
      {done?<button className="secondary" onClick={()=>go(reef?'mapa':'fabrica')}>{reef?'Ver zona':'Ver fábrica'}</button>:<>
        <div className="line"><strong>Coste</strong><span className="cost"><Art name="plates" size={28}/>{costs[id]} placas</span></div>
        <div className="bar"><i style={{width:percent(g.plates,costs[id])}}/></div>
        <p>{why??(reef?'La reserva se paga ahora y no se puede cancelar.':'Tienes materiales suficientes.')}</p>
        <button className="primary" disabled={!!why} onClick={()=>{buy(id);onClose()}}>{reef?'Reservar '+area[id]:id==='F'?'Encender el faro':'Construir'}</button>
      </>}
    </>
  }
  return <>
    <div className="line"><b>Proyectos · {order.filter(i=>g.owned[i]).length}/{order.length}</b><span className="cost"><Art name="plates" size={25}/>{fmt(g.plates)}</span></div>
    <p>Usa las placas que recuperas al reciclar para investigar y restaurar la bahía.</p>
    {order.map(id=><ProjectCard key={id} game={g} id={id} select={()=>show(id)}/>)}
  </>
}

function MapPanel({go,zone}:{go:(p:Page)=>void;zone:Zone}){
  const {game:g,setRoute}=useGame(),v=view(g)
  const [z,set]=useState(zone)
  if(!g.owned.E)return <>
    <div className="hero"><Art name="map" size={78}/><h3>Bahía Aguja</h3><p>Con una grúa y la balsa en nivel 2 podrás conseguir un robot. La pasarela abrirá dos rutas.</p></div>
    <div className="box"><h3>Cala y Canal</h3><p>Cada 90 segundos cambia la corriente fuerte. Sigue su recorrido para recoger tres lotes en lugar de uno.</p></div>
    <button className="primary" onClick={()=>go('taller')}>Ir al taller</button>
  </>
  return <>
    <div className="box tide">
      <h3><Waves size={22}/> Corriente fuerte en {area[g.strong]}</h3>
      <p>{area[other(g.strong)]} en {duration(v.phaseMs)} · {area[g.strong]} en {duration(v.phaseMs+phaseLength*intervalMs)}</p>
    </div>
    <div className="line"><strong>Robot en {area[v.route]}</strong><b>+{v.offer} lotes</b></div>
    <p>{v.reason}{v.diverted?' · Termina en '+duration(v.phaseMs):''}</p>
    <div className="tabs">
      {zones.map(id=><button key={id} aria-pressed={!g.follow&&g.fixed===id} onClick={()=>{setRoute(id);set(id)}}>{area[id]}</button>)}
      <button disabled={!v.sonar} aria-pressed={g.follow&&v.sonar} onClick={()=>setRoute('auto')}>Auto</button>
    </div>
    {!v.sonar&&<p>Activa la sonda para el seguimiento automático.</p>}
    <h3>Arrecifes</h3>
    <div className="tabs">{zones.map(id=><button key={id} aria-pressed={z===id} onClick={()=>set(id)}>{area[id]}<small>{reefName[g.reefs[id]]}</small></button>)}</div>
    <Reefs g={g} z={z}/>
    {!g.owned[z]&&<button className="secondary" onClick={()=>go('taller')}>Planificar en el taller <ChevronRight size={17}/></button>}
  </>
}

function FactoryPanel({go}:{go:(p:Page)=>void}){
  const {game:g,setModule}=useGame()
  const v=view(g)
  return <>
    <p>El robot tiene su propia prensa para recuperar placas adicionales. No consume el material almacenado en tu balsa.</p>
    <div className="stats"><span>Entrada<b>{v.offer} lotes</b></span><span>Prensa<b>{v.capacity} / viaje</b></span><span>Energía<b>{v.power} / {v.maxPower}</b></span></div>
    <div className="box">
      <div className="line"><strong>Tolva de residuos</strong>{g.raw} / {hopperLimit}</div>
      <div className="bar"><i style={{width:percent(g.raw,hopperLimit)}}/></div>
      <p>{g.raw+v.offer>hopperLimit?'La tolva se llena. El cilindro aumenta la salida.':'La prensa transforma cada lote en una placa al final del viaje.'}</p>
    </div>
    <div className="line"><b>Producción</b><span>{v.rate} en {g.history.length*5} s</span></div>
    <div className="line"><b>Total procesado</b>{fmt(g.produced)} placas</div>
    <h3>Distribución de energía</h3>
    <p>{g.owned.T?'La turbina alimenta ambas mejoras.':g.module?'Solo hay una toma libre para investigación.':'Construye mejoras en el taller para activar módulos.'}</p>
    <div className="tabs">{(['S','C'] as const).map(id=><button key={id} disabled={g.owned.T||!g.owned[id]} aria-pressed={id==='S'?v.sonar:v.cylinder} onClick={()=>setModule(id)}>{id==='S'?'Sonda':'Cilindro'}</button>)}</div>
    <button className="primary" onClick={()=>go('taller')}>Abrir taller</button>
  </>
}

function Journal({go,win}:{go:(p:Page)=>void;win:boolean}){
  const g=useGame(s=>s.game), stats=g.victory??g
  return <>
    <div className="hero"><Art name={g.victory?'star':'book'} size={64}/><h3>{g.victory?'¡El faro vuelve a brillar!':'Devuelve la vida a la bahía'}</h3>
      <p>{g.victory?'Los dos arrecifes están a salvo. La estación puede seguir trabajando.':'Recoge residuos, fabrica placas y úsalas para restaurar Cala y Canal.'}</p></div>
    <div className="stats"><span>Tiempo<b>{duration(stats.ms)}</b></span><span>Placas<b>{fmt(stats.produced)}</b></span><span>Auto<b>{stats.trips?Math.round(stats.autoTrips*100/stats.trips)+'%':'—'}</b></span></div>
    {g.victory&&<small>Resultados de la primera vez que encendiste el faro.</small>}
    {!win&&<>
      {[
        [g.earned>0,'Recicla tus primeros residuos','Arrastra un objeto del mar a la cubierta. Desliza la palanca hacia la derecha para procesar la carga. Al venderla recibes dinero y placas.'],
        [g.machines.some(m=>m.kind==='crane'),'Compra una grúa','Abre la tienda y selecciona una casilla libre. Recibes el material cuando el gancho vuelve a subir.'],
        [g.machines.some(m=>m.kind==='mill'),'Automatiza las ventas','Instala una recicladora para convertir los residuos en dinero. Selecciona cualquier máquina para mejorarla.'],
        [g.level>1,'Amplía la balsa','Pulsa Balsa para comprar nuevas filas y columnas. Cada nivel aumenta el precio de venta del material.'],
        [g.owned.D,'Explora la bahía','Invierte '+costs.D+' placas en un robot para conseguir más placas en el mar.'],
        [g.owned.E,'Abre dos nuevas rutas','Construye la pasarela y elige una bocana en el mapa.'],
        [g.owned.C||g.owned.S,'Elige tu primera mejora','La sonda sigue la marea. El cilindro acelera la prensa si hay suficientes lotes.'],
        [g.owned.T,'Genera más energía','Construye las dos mejoras y la turbina para encenderlas a la vez.'],
        [zones.every(z=>g.reefs[z]==='done'),'Protege los arrecifes','Reserva una marea sin motores en cada zona. Prepara la tolva para compensar la caída de entrada.'],
        [g.owned.F,'Enciende el faro','Con la turbina y los dos arrecifes listos, invierte '+costs.F+' placas en el faro.']
      ].map(([done,label,text],i)=><div className="step" key={i}><b className={done?'ok':''}>{done?<Check size={17}/>:i+1}</b><div><strong>{label}</strong><p>{text}</p></div></div>)}
      <button className="secondary" onClick={()=>go('taller')}>Ver proyectos</button>
    </>}
  </>
}

type SettingsProps={prefs:Prefs;setPrefs:(p:Prefs)=>void;close:()=>void}
function Settings({prefs:p,setPrefs,close}:SettingsProps){
  const s=useGame()
  const upload=useRef<HTMLInputElement>(null)
  const [replace,set]=useState<File|'reset'|null>(null)
  if(replace)return <>
    <h3>{replace==='reset'?'¿Empezar de nuevo?':'¿Cargar '+replace.name+'?'}</h3>
    <p>La partida actual se sustituirá. Puedes descargar una copia antes de continuar.</p>
    <button className="secondary" onClick={s.exportSave}><Download/> Exportar partida actual</button>
    <button className="primary danger" onClick={()=>{if(replace==='reset')s.reset();else s.importSave(replace);close()}}>Confirmar y sustituir</button>
    <button className="secondary" onClick={()=>set(null)}>Cancelar</button>
  </>
  return <>
    <h3>Imagen y sonido</h3>
    {([['low','Calidad baja'],['reduced','Movimiento reducido'],['muted','Silenciar todo']] as const).map(([k,label])=><label key={k} className="line">{label}<input type="checkbox" checked={p[k]} onChange={()=>setPrefs({...p,[k]:!p[k]})}/></label>)}
    {([['ambience','Oleaje'],['effects','Efectos']] as const).map(([k,label])=><label className="line" key={k}>{label}<input type="range" min="0" max="1" step=".05" value={p[k]} disabled={p.muted} onChange={e=>setPrefs({...p,[k]:Number(e.target.value)})}/></label>)}
    <h3>Partida local</h3>
    <p>{s.warning??(s.savedAt?'Guardada el '+new Date(s.savedAt).toLocaleString('es-ES'):'Guardando…')}</p>
    <p>Al volver se acreditan hasta 8 horas a velocidad normal. Si borras los datos de este sitio, necesitarás una copia.</p>
    <div className="tabs"><button onClick={s.exportSave}><Download size={17}/> Exportar</button><button onClick={()=>upload.current?.click()}><Upload size={17}/> Importar</button></div>
    <input ref={upload} hidden type="file" accept=".json,application/json" onChange={e=>{set(e.target.files?.[0]??null);e.target.value=''}}/>
    <button className="secondary red" onClick={()=>set('reset')}><RotateCcw size={17}/> Nueva partida</button>
    <p><CircleHelp size={15}/> Usa dos dedos para acercar la cámara. Con teclado, R recoge un lote, Espacio procesa, + y − ajustan la cámara, 0 encuadra y Esc cancela.</p>
    <a className="link" href="./clasico/">Abrir la partida clásica de la versión 0.1</a>
  </>
}
const titles={taller:'Proyectos',mapa:'Mapa de rutas',diario:'Diario de la bahía',ajustes:'Ajustes',fabrica:'Prensa del robot',victoria:'Bahía restaurada'}
export function Panel(props:SettingsProps&{page:Page;go:(page:Page)=>void;zone:Zone}){
  const {page,close,go,zone}=props
  return <Dialog title={titles[page]} close={close} side={page!=='victoria'}>
    {page==='taller'?<Workshop onClose={close} go={go}/>:page==='mapa'?<MapPanel go={go} zone={zone}/>:page==='fabrica'?<FactoryPanel go={go}/>:page==='ajustes'?<Settings {...props}/>:<Journal win={page==='victoria'} go={go}/>}
    {page==='victoria'&&<button className="primary" onClick={close}>Seguir en la bahía</button>}
  </Dialog>
}
