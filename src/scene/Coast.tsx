import { useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import type { Group, Mesh } from 'three'
import { padSlot, refineryTime, stockLimit, woodIndex, type Game } from '../domain/game'
import { Scenery, palm, seaweed, type Model } from './nature'
import { MachineModel } from './Platform'
import { flotsamShapes } from './Ocean'
import { coastTop, island, landUnlocked, pierAngle, refineryPose } from './layout'

export type CoastFeature = 'pad' | 'grove' | 'refinery'

function shore(m: Model) {
  m.round('#16a298',[0,-.17,0],2.96,2.4,.51,[0,.1,0],10)
  m.round('#e2a966',[0,.21,0],2.53,2.92,.76,[0,.1,0],10)
  m.round('#ffdb98',[0,.25,0],2.62,2.84,.39,[0,.1,0],10)
  m.round('#a5ce64',[0,.56,0],2.52,2.57,.18,[0,.1,0],10)
  m.round('#d2df80',[0,.65,0],2.41,2.5,.015,[0,.1,0],10)
  m.box('#d6c295',[.2,.668,.55],[3.25,.04,.45],[0,.10,0])
  for(const [x,z,r] of [[-1.6,-1.45,.42],[-.66,-1.99,.29],[1.68,-1.48,.41],[2.13,-.6,.24],[-1.96,.6,.35],[-1.2,1.66,.26],[.05,1.94,.27],[-1.55,1.25,.19]]){
    m.facet('#86a77a',[x,.67,z],[r,.56*r,r])
    m.facet('#38a578',[x+.16,.67,z+.12],[r*.5,r*.62,r*.5])
  }
  palm(m,-1.66,.58,-1.12,1.29,-.42)
  palm(m,1.78,.57,-.98,1.02,.37)
  seaweed(m,-1.72,.59,.95,.64)
  seaweed(m,.43,.58,1.69,.55)
  seaweed(m,1.56,.54,-1.44,.68)
  for (const [x,z,r] of [[-2.67,.66,.36],[1.95,1.94,.22],[-1.63,2.1,.37],[2.68,-.58,.22]]) {
    m.facet('#6e8591',[x,.16,z],[r,.8*r,r])
    m.facet('#b6c8c0',[x+.16,.17,z+.1],[r*.62,.51*r,r*.69])
  }
}

function tree(m:Model, x:number,z:number, height:number){
  m.round('#805840',[x,height*.31,z],.085,.14,height*.62,[0,.3,.04],7)
  m.facet('#198e64',[x,height*.67,z],[.47*height,.43*height,.41*height])
  m.facet('#45c16e',[x-.16,height*.84,z+.08],[.34*height,.33*height,.31*height])
  m.facet('#9ad55f',[x+.17,height*.83,z-.14],[.3*height,.29*height,.29*height])
}
function grove(m:Model){
  m.box('#62b66c',[0,.009,0],[1.91,.068,1.48])
  tree(m,-.6,-.33,1.13)
  tree(m,.52,-.36,1.04)
  tree(m,-.04,.24,1.36)
}
function refinery(m:Model){
  const navy='#19394f', teal='#008d94', cream='#fff8dc', gold='#ffb322'
  m.box(navy,[0,.11,0],[2.05,.22,1.57])
  m.box(teal,[0,.2,0],[2.07,.08,1.53])
  m.box(cream,[0,.64,-.08],[1.77,.84,1.27])
  m.box(navy,[0,1.07,-.09],[1.89,.1,1.38])
  m.box(teal,[0,1.15,-.09],[1.92,.11,1.4])
  // Tolva octogonal con borde de seguridad y garganta oscura.
  m.round(navy,[0,1.29,.07],.58,.46,.24)
  m.round('#ee622a',[0,1.51,.07],.81,.53,.38)
  m.round(gold,[0,1.72,.07],.85,.85,.14)
  m.round(navy,[0,1.796,.07],.71,.71,.03)
  m.round('#0b263e',[0,1.817,.07],.57,.57,.03)
  for(const s of [-1,1]){
    const x=s*.775
    m.round(navy,[x,1.42,-.57],.116,.153,.78)
    m.round('#f85a34',[x,1.79,-.57],.14,.142,.57)
    m.round(cream,[x,1.84,-.57],.146,.146,.14)
    m.round(navy,[x,2.09,-.57],.171,.171,.09)
    m.box(teal,[x,.66,.575],[.21,.78,.28])
    m.box(gold,[x,.94,.736],[.151,.146,.082])
    m.box(navy,[x,.53,.736],[.14,.36,.044])
    for(let i=0;i<3;i++)m.box('#52f7df',[x,.44+.087*i,.765],[.105,.043,.018])
    m.box(gold,[.489*s,.305,.88],[.10,.184,.814])
  }
  m.box(navy,[0,.64,.609],[1.14,.699,.244])
  m.box('#0a2335',[0,.596,.737],[.95,.49,.038])
  m.box(navy,[0,.25,.893],[.927,.186,.782])
  for(let i=0;i<5;i++)m.round('#85a8ae',[0,.346,.75+i*.106],.048,.048,.883,[0,0,Math.PI/2],8)
}

function plunger(m:Model){
  m.box('#577586',[0,0,.79],[.87,.123,.27])
  m.box('#ffcd45',[0,.006,.93],[.88,.113,.035])
  for(let i=-2;i<=2;i++) m.box('#283e4a',[i*.174,0,.955],[.072,.12,.02],[0,0,-.55])
}

function Refinery({game,reduced,targeting,inside}:Pick<Props,'game'|'reduced'|'targeting'|'inside'>){
  const head=useRef<Group>(null)
  const waiting=useRef<Group>(null)
  const product=useRef<Mesh>(null)
  const ring=useRef<Mesh>(null)
  const phase=game.processingUntil>game.ms ? Math.max(0,1-(game.processingUntil-game.ms)/refineryTime(game)) : 0
  const full=stockLimit(game)
  const fill=game.stock/full
  useFrame(({clock})=>{
    const t=reduced ? 0 : clock.elapsedTime
    if(head.current)head.current.position.y=.79-(reduced?0:.28*Math.sin(Math.PI*phase)**6)
    if(product.current)product.current.position.z=reduced?1:.75+.47*Math.max(0,(phase-.56)/.44)
    if(waiting.current)waiting.current.position.y=2.15+.073*Math.sin(3*t)
    if(ring.current)ring.current.scale.setScalar(1+.075*Math.sin(5*t))
  })
  return <>
    <Scenery draw={refinery}/>
    <group ref={head}><Scenery draw={plunger}/></group>
    <mesh ref={product} visible={phase>.56} position-y={.45}>
      <boxGeometry args={[.68,.112,.29]}/><meshStandardMaterial color="#32e8d1"/>
    </mesh>
    {Array.from({length:game.refinery-1},(_,i)=><mesh key={i} position={[-.21+i*.21,1.078,.613]}>
      <boxGeometry args={[.144,.062,.047]}/><meshBasicMaterial color="#fff79c"/>
    </mesh>)}
    {fill>0&&<mesh position={[0,1.82,.07]}>
      <cylinderGeometry args={[.53,.5,.035+Math.min(fill,1)*.2,8]}/>
      <meshStandardMaterial color={fill>=1?'#ef5d2e':'#47e8cc'}/>
    </mesh>}
    {game.magnet>0&&<group ref={waiting} scale={.82} position={[0,2.15,.07]} rotation-y={.41}>
      <Scenery draw={flotsamShapes[game.magnetIndex]??logs}/>
    </group>}
    {(targeting||game.magnet>0)&&<mesh ref={ring} rotation-x={-Math.PI/2} position={[0,1.879,.07]}>
      <ringGeometry args={[.71,.848,32]}/>
      <meshBasicMaterial color={game.magnet?'#ffb11b':inside?'#adff67':'#5affff'} toneMapped={false}/>
    </mesh>}
    {targeting&&<mesh position-y={.04} rotation-x={-Math.PI/2}>
      <ringGeometry args={[1.28,1.35,32]}/><meshBasicMaterial color={inside?'#adff67':'#ffffff'}/>
    </mesh>}
  </>
}
function pad(m:Model){
  m.box('#1e4963',[0,.078,0],[1.71,.15,1.62])
  m.box('#b9d1c8',[0,.172,0],[1.58,.08,1.49])
  for (const x of [-.67,.67]) for (const z of [-.63,.63])
    m.box('#fdb850',[x,.218,z],[.19,.017,.19])
}
function logs(m:Model){
  for(const [x,y,z] of [[-.27,.17,.03],[.09,.16,.04],[-.09,.38,-.02]]){
    m.round('#986049',[x,y,z],.156,.156,.66,[Math.PI/2,0,.12],8)
    m.round('#f6cb80',[x,y,z+.335],.13,.13,.025,[Math.PI/2,0,.12],8)
  }
}
function dock(m:Model){
  m.box('#2e5b69',[0,-.08,0],[1.18,.18,2.92])
  for(let i=0;i<9;i++) m.box('#dfbc77',[0,.043,1.29-i*.326],[1.24,.104,.30])
  for(const x of [-.54,.54]) for(const z of [-1.21,.08,1.32]){
    m.round('#a17b51',[x,-.06,z],.057,.069,.52)
    m.round('#f6d594',[x,.22,z],.066,.066,.054)
  }
}
function cross(m:Model){
  m.box('#fcfff1',[0,.014,0],[.45,.035,.086])
  m.box('#fcfff1',[0,.015,0],[.086,.034,.45])
}
interface Props {
  game:Game
  reduced:boolean
  building:boolean
  dragging:number|null
  targeting:boolean
  inside:boolean
  onFeature:(feature:CoastFeature)=>void
  onSlot:(slot:number)=>void
  onGrab:(index:number,x:number,y:number,pointerId:number)=>void
}
export function Coast({game,reduced,building,dragging,targeting,inside,onFeature,onSlot,onGrab}:Props){
  const coast=island(game.level)
  const unlocked=landUnlocked(game)
  const pose=refineryPose(unlocked)
  const machine=game.machines.find(m=>m.slot===padSlot)
  const ready=game.grove&&game.readyAt[woodIndex]<=game.ms&&dragging!==woodIndex
  const activate=(feature:CoastFeature)=>(e:ThreeEvent<MouseEvent>)=>{
    e.stopPropagation()
    if(feature==='pad'&&game.cranePad)onSlot(padSlot)
    else if(!building)onFeature(feature)
  }
  return <group position={[coast.x,0,coast.z]} onPointerDown={e=>e.stopPropagation()}>
    <Scenery draw={shore}/>
    {game.level>0&&<group rotation-y={pierAngle}><group position={[0,.48,2.71]} scale-z={.64}><Scenery draw={dock}/></group></group>}
    {unlocked&&<group position={[1.23,coastTop,.74]} onClick={activate('pad')}>
      <Scenery draw={pad}/>
      {machine?<group position-y={.24}><MachineModel kind="crane" machine={machine} ms={game.ms} angle={-.97} reach={1.85} reduced={reduced}/></group>:
        <group position-y={.23} scale={building&&game.cranePad?1.6:1}><Scenery draw={cross}/></group>}
      {!machine&&game.cranePad&&<pointLight color="#61fff0" intensity={2} distance={1} position={[0,.42,0]}/>}
    </group>}
    {unlocked&&<group position={[.38,coastTop,-1.10]} onClick={activate('grove')}>
      {game.grove?<Scenery draw={grove}/>:<>
        <mesh position-y={.017}><boxGeometry args={[1.91,.05,1.48]}/><meshStandardMaterial color="#88c56a"/></mesh>
        <group position-y={.06}><Scenery draw={cross}/></group>
      </>}
    </group>}
    <group position={[pose.x,coastTop,pose.z]} rotation-y={-.25} scale={pose.size} onClick={activate('refinery')}>
      <Refinery game={game} reduced={reduced} targeting={targeting} inside={inside}/>
    </group>
    {ready&&<group position={[-.11,.68,-.38]} onPointerDown={e=>{
      const {isPrimary,button,clientX,clientY,pointerId}=e.nativeEvent
      if(building||dragging!==null||button!==0||isPrimary===false)return
      e.stopPropagation()
      onGrab(woodIndex,clientX,clientY,pointerId)
    }}>
      <Scenery draw={logs}/>
      <mesh position-y={.36}><sphereGeometry args={[.82,10,7]}/><meshBasicMaterial visible={false}/></mesh>
      <mesh rotation-x={-Math.PI/2} position-y={.055}><ringGeometry args={[.52,.57,28]}/><meshBasicMaterial color="#ffffff" side={2}/></mesh>
    </group>}
  </group>
}
