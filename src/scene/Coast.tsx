import type { ThreeEvent } from '@react-three/fiber'
import { padSlot, woodIndex, type Game } from '../domain/game'
import { Scenery, type Model } from './nature'
import { MachineModel } from './Platform'

export const coastBearing = Math.atan2(8,12)
export const coastX = -4.48
export const coastZ = -5.05
export const coastTop = .65
export type CoastFeature = 'pad' | 'grove' | 'refinery'

function shore(m: Model) {
  m.round('#16a298',[0,-.17,0],2.96,2.4,.51,[0,.1,0],10)
  m.round('#d7a47e',[0,.21,0],2.53,2.92,.76,[0,.1,0],10)
  m.round('#a5ce64',[0,.56,0],2.52,2.57,.18,[0,.1,0],10)
  m.round('#d2df80',[0,.65,0],2.41,2.5,.015,[0,.1,0],10)
  m.box('#d6c295',[.2,.668,.55],[3.25,.04,.45],[0,.10,0])
  for(const [x,z,r] of [[-1.6,-1.45,.42],[-.66,-1.99,.29],[1.68,-1.48,.41],[2.13,-.6,.24],[-1.96,.6,.35],[-1.2,1.66,.26],[.05,1.94,.27],[-1.55,1.25,.19]]){
    m.facet('#86a77a',[x,.67,z],[r,.56*r,r])
    m.facet('#38a578',[x+.16,.67,z+.12],[r*.5,r*.62,r*.5])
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
  m.box('#173c56',[0,.1,0],[1.82,.21,1.5])
  m.box('#ffedc5',[0,.49,0],[1.56,.73,1.23])
  m.box('#05a6a4',[0,.88,0],[1.64,.15,1.30])
  m.box('#174a62',[0,.55,.63],[.66,.22,.07])
  m.box('#65ffcb',[.06,.55,.675],[.36,.083,.045])
  m.round('#295d74',[.49,.95,-.22],.14,.18,.98,[0,0,0],8)
  m.round('#ffd35d',[.49,1.47,-.22],.19,.18,.13,[0,0,0],8)
  m.box('#f18936',[-.7,.34,.56],[.46,.38,.42])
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
  onFeature:(feature:CoastFeature)=>void
  onSlot:(slot:number)=>void
  onGrab:(index:number,x:number,y:number,pointerId:number)=>void
}
export function Coast({game,reduced,building,dragging,onFeature,onSlot,onGrab}:Props){
  const machine=game.machines.find(m=>m.slot===padSlot)
  const ready=game.grove&&game.readyAt[woodIndex]<=game.ms&&dragging!==woodIndex
  const activate=(feature:CoastFeature)=>(e:ThreeEvent<MouseEvent>)=>{
    e.stopPropagation()
    if(feature==='pad'&&game.cranePad)onSlot(padSlot)
    else if(!building)onFeature(feature)
  }
  return <group position={[coastX,0,coastZ]}>
    <Scenery draw={shore}/>
    <group position={[.56,.41,2.62]} rotation-y={.45}><Scenery draw={dock}/></group>
    <group position={[1.23,coastTop,.74]} onClick={activate('pad')}>
      <Scenery draw={pad}/>
      {machine?<group position-y={.24}><MachineModel kind="crane" machine={machine} ms={game.ms} angle={-.97} reach={1.85} reduced={reduced}/></group>:
        <group position-y={.23} scale={building&&game.cranePad?1.6:1}><Scenery draw={cross}/></group>}
      {!machine&&game.cranePad&&<pointLight color="#61fff0" intensity={2} distance={1} position={[0,.42,0]}/>}
    </group>
    <group position={[.38,coastTop,-1.10]} onClick={activate('grove')}>
      {game.grove?<Scenery draw={grove}/>:<>
        <mesh position-y={.017}><boxGeometry args={[1.91,.05,1.48]}/><meshStandardMaterial color="#88c56a"/></mesh>
        <group position-y={.06}><Scenery draw={cross}/></group>
      </>}
    </group>
    <group position={[-1.10,coastTop,.16]} onClick={activate('refinery')}>
      <Scenery draw={refinery}/>
      {Array.from({length:game.refinery-1},(_,i)=><mesh key={i} position={[-.64+i*.34,1.04,-.45]}>
        <cylinderGeometry args={[.13,.17,.28,8]}/><meshStandardMaterial color="#ffc75a"/>
      </mesh>)}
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
