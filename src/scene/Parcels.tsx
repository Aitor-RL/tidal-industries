import { useMemo } from 'react'
import { MathUtils } from 'three'
import { growthTime, type Game, type Machine } from '../domain/game'
import { Scenery, seaweed, type Model } from './nature'
import { pitch } from './machines'

const navy='#1b3c53', cream='#fff8e4', sea='#078e95', gold='#ffb433'
const quarter=Math.PI/2

function turf(m:Model) {
  m.box('#754838',[0,.065,0],[1.996,.13,1.996])
  m.box('#468c49',[0,.139,0],[2.034,.095,2.034])
  m.box('#9fd950',[0,.192,0],[2.022,.03,2.022])
  for (const [x,z,r] of [[-.59,-.34,.33],[.54,-.54,.34],[.14,.47,.29]]) {
    m.round('#7ab541',[x,.213,z],r+.08,r+.08,.024)
    m.round('#986331',[x,.25,z],r*.42,r*.56,.115)
    m.round('#fed39a',[x,.309,z],r*.35,r*.35,.011)
  }
  for(const [x,z] of [[.67,.43],[-.75,.3],[.08,-.78],[-.42,.78]]) {
    seaweed(m,x,.206,z,.31)
    m.facet('#fffaac',[x+.082,.318,z+.014],[.062,.062,.062])
  }
}

function trees(m:Model) {
  for (const [x,z,h] of [[-.59,-.34,1.26],[.54,-.54,1.57],[.14,.47,.98]]) {
    m.round('#935c37',[x,h*.27,z],.086,.12,h*.54,[0,.2,-.024],7)
    for (let i=0;i<3;i++) {
      const radius=.544-i*.083
      m.round(['#117565','#24a86b','#7ad84b'][i],[x,h*(.48+i*.19),z],
        i===2?0:radius*.34,radius,h*.454,[0,i*.73,0],7)
    }
  }
}

function readyLogs(m:Model) {
  for(const [x,y] of [[-.111,.097],[.105,.097],[0,.257]]) {
    m.round('#994e2d',[x,y,0],.1,.1,.547,[quarter,0,0],8)
    m.round('#ffdf9e',[x,y,.277],.089,.089,.02,[quarter,0,0],8)
  }
}

export function Forest({machine,ms,reduced}:{machine?:Machine;ms:number;reduced:boolean}) {
  const growing=!!machine?.due
  const progress=growing ? MathUtils.clamp(1-(machine.due-ms)/growthTime,0,1) : 1
  const stage=reduced ? Math.floor(progress*4)/4 : progress
  return <>
    <Scenery draw={turf}/>
    <group position-y={.29} scale-y={.075+.925*stage}>
      <Scenery draw={trees}/>
    </group>
    {!growing&&<group position={[-.565,.219,.55]} rotation-y={.28}><Scenery draw={readyLogs}/></group>}
  </>
}

function cabin(m:Model) {
  const coral='#ee5832'
  m.box(navy,[0,.1,0],[1.9,.2,1.67])
  m.box('#bb7b42',[0,.208,0],[1.94,.101,1.7])
  m.box(cream,[0,.68,-.08],[1.54,.89,1.24])
  for (const side of [-1,1]) {
    const x=side*.775
    m.box(sea,[x,.704,.509],[.102,.909,.124])
    m.box(navy,[x,.68,-.106],[.06,.47,.704])
    m.box('#78e9fd',[x*1.05,.68,-.106],[.04,.38,.609])
    m.box(navy,[x*1.09,.68,-.106],[.04,.415,.052])
    m.box(navy,[x*.61,.712,.565],[.396,.38,.055])
    m.box('#6ddceb',[x*.61,.712,.602],[.306,.30,.029])
    m.box(navy,[x*.61,.712,.627],[.039,.327,.023])
    m.box(coral,[x*.61,.493,.64],[.422,.065,.202])
    m.box(sea,[x*.61,.564,.671],[.355,.084,.093])
    m.face(cream,[-.78,1.11,side*.614-.08],[.78,1.11,side*.614-.08],[0,1.59,side*.614-.08])
    m.box('#a43329',[x*.591,1.277,-.074],[1.119,.141,1.629],[0,0,-side*.543])
    for(let i=0;i<4;i++) {
      m.box(i%2?coral:'#ff7743',[x*.591,1.344,-.666+i*.397],[1.118,.116,.387],[0,0,-side*.543])
    }
  }
  m.box('#ffb042',[0,1.635,-.072],[.167,.137,1.656])
  m.box(navy,[.481,1.547,-.427],[.243,.57,.291])
  m.box(gold,[.481,1.826,-.427],[.322,.1,.336])
  m.box(navy,[0,.587,.55],[.428,.716,.11])
  m.box(sea,[0,.565,.619],[.328,.59,.056])
  m.box(gold,[.116,.575,.664],[.064,.063,.069])
  m.box('#f5ca83',[0,.206,.823],[.636,.16,.369])
  m.box('#f5ca83',[0,.1,.984],[.766,.142,.174])
  m.box(navy,[0,1.062,.572],[.64,.173,.093])
}

export function House({workers}:{workers:number}) {
  return <>
    <Scenery draw={cabin}/>
    {[0,1,2].map(i=><mesh key={i} position={[(i-1)*.178,1.063,.63]}>
      <boxGeometry args={[.119,.089,.033]}/>
      <meshBasicMaterial color={i<workers?'#7bffb5':'#577084'}/>
    </mesh>)}
  </>
}

// Bits de salida en orden sur, este, norte, oeste. A1 sale al puente por el oeste.
export function exits(game:Game,slot:number) {
  const adjacent=[slot+5,slot%5===4?-1:slot+1,slot-5,slot%5===0?-1:slot-1]
  return adjacent.reduce((mask,neighbor,i)=>{
    const node=game.machines.find(m=>m.slot===neighbor&&m.slot<20)
    const path=node && ['house','road','forest'].includes(node.kind)
    return path ? mask|(1<<i) : mask
  },slot===0?8:0)
}

function pave(m:Model, mask:number, connected:boolean) {
  const strip=connected?'#42ffdd':'#ffb32f'
  m.box('#91a9ad',[0,.022,0],[2,.043,2])
  m.box('#445c70',[0,.06,0],[1.033,.069,1.033])
  for(let i=0;i<4;i++) {
    const angle=i*quarter
    const px=Math.sin(angle), pz=Math.cos(angle)
    if(mask&(1<<i)) {
      const start=.51, end=pitch/2
      const length=end-start, center=(start+end)/2
      m.box('#445c70',[px*center,.06,pz*center],[1.033,.068,length],[0,angle,0])
      for(const s of [-1,1]){
        m.box(cream,[px*center+s*pz*.443,.099,pz*center-s*px*.443],[.064,.015,length],[0,angle,0])
      }
      m.box(gold,[px*center,.098,pz*center],[.067,.015,.39],[0,angle,0])
    } else {
      m.box(cream,[px*.447,.099,pz*.447],[.938,.015,.064],[0,angle,0])
    }
    const x=px*.79+pz*.81,z=pz*.79-px*.81
    m.box(navy,[x,.082,z],[.275,.088,.275])
    m.box(strip,[x,.136,z],[.183,.027,.183])
  }
  m.round(navy,[0,.105,0],.229,.229,.028)
  m.round(strip,[0,.123,0],.136,.136,.021)
}

export function Road({mask,connected}:{mask:number;connected:boolean}){
  const draw=useMemo(()=>(m:Model)=>pave(m,mask,connected),[mask,connected])
  return <Scenery draw={draw}/>
}
