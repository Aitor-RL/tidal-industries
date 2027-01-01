import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Component, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { view, intervalMs, grid, type Game, type Zone } from '../domain/game'
import { Platform } from './Platform'
import { Ocean, seaScale } from './Ocean'
import { Coast, coastBearing, coastX, coastZ, coastTop, type CoastFeature } from './Coast'

export type DropTarget = 'raft' | 'coast'
export type FindDrop = (x:number,y:number)=>DropTarget|null

type WorldProps = {
  game: Game
  low: boolean
  reduced: boolean
  zoom: number
  onSelect: () => void
  onZone: (zone: Zone) => void
  onFailure: () => void
  building:boolean
  onSlot:(slot:number)=>void
  dragging:number|null
  onGrab:(index:number,x:number,y:number,pointerId:number)=>void
  dropRef:MutableRefObject<FindDrop|null>
  activeDrop:DropTarget|null
  onCoast:(feature:CoastFeature)=>void
}
export function framing(width:number,height:number,level:number){
  return Math.min(width/(width<height?16:19.8),height/11.9)/seaScale(level)
}

function DropRay({level,dropRef}: {level:number;dropRef:WorldProps['dropRef']}){
  const {camera,gl}=useThree()
  useLayoutEffect(()=>{
    const raycaster=new THREE.Raycaster()
    const cursor=new THREE.Vector2()
    const point=new THREE.Vector3()
    const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.65)
    const scale=seaScale(level)
    const {cols,rows}=grid(level)
    const cos=Math.cos(coastBearing),sin=Math.sin(coastBearing)
    dropRef.current=(x,y)=>{
      const {left,top,width,height}=gl.domElement.getBoundingClientRect()
      if(x<left||y<top||x>left+width||y>top+height||!width||!height)return null
      camera.updateMatrixWorld()
      cursor.set((x-left)/width*2-1,1-(y-top)/height*2)
      raycaster.setFromCamera(cursor,camera)
      const margin=.4+16/(camera as THREE.OrthographicCamera).zoom
      plane.constant=-.65
      if(raycaster.ray.intersectPlane(plane,point)&&Math.abs(point.x)<=cols*1.125+margin&&Math.abs(point.z)<=rows*1.125+margin)return 'raft'
      plane.constant=-coastTop*scale
      if(!raycaster.ray.intersectPlane(plane,point))return null
      const localX=(cos*point.x-sin*point.z)/scale-coastX
      const localZ=(sin*point.x+cos*point.z)/scale-coastZ
      return Math.hypot(localX,localZ)<=2.62+margin/scale ||
        (Math.abs(localX-.56)<1&&localZ>1.3&&localZ<4) ? 'coast' : null
    }
    return ()=>{dropRef.current=null}
  },[level,dropRef,camera,gl])
  return null
}
function Framing({zoom,reduced,level}:Pick<WorldProps,'zoom'|'reduced'>&{level:number}) {
  const size=useThree(s=>s.size)
  const camera=useThree(s=>s.camera) as THREE.OrthographicCamera
  const scale=framing(size.width,size.height,level)
  const target=scale*zoom
  useLayoutEffect(()=>{
    camera.position.set(16,16.82,24)
    camera.lookAt(0,.82,0)
    camera.zoom=scale
    camera.updateProjectionMatrix()
  },[camera,scale])
  useFrame((_,dt)=>{
    if(Math.abs(target-camera.zoom)>.002){
      camera.zoom=reduced?target:THREE.MathUtils.damp(camera.zoom,target,10,dt)
      camera.updateProjectionMatrix()
    }
  })
  return null
}

const point=(x:number,z:number)=>new THREE.Vector3(x,0,z)
const pier=point(0,3.98)
const trips={
  A:new THREE.CatmullRomCurve3([pier,point(-2,4.2),point(-5.65,4.1),point(-6.04,1.53)]),
  B:new THREE.CatmullRomCurve3([pier,point(4.6,4.15),point(5.3,-1.2),point(3.78,-4.78)]),
  dock:new THREE.CatmullRomCurve3([pier,point(1.7,4.52),point(3.36,4.86)])
}
function Skimmer({game,reduced,onSelect}:Pick<WorldProps,'game'|'reduced'|'onSelect'>){
  const rig=useRef<THREE.Group>(null!)
  const dest=game.owned.E?view(game).route:'dock'
  const target=useMemo(()=>new THREE.Vector3(),[])
  const forward=useMemo(()=>new THREE.Vector3(),[])
  const cycle=(game.ms%intervalMs)/intervalMs
  useFrame(({clock},dt)=>{
    const u=reduced?0.35:Math.min(1,Math.min(cycle,1-cycle)*2.5)
    const path=trips[dest]
    path.getPoint(u,target)
    path.getTangent(u,forward)
    const dir=cycle>.5&&!reduced?-1:1
    const model=rig.current
    const heading=Math.atan2(forward.x*dir,forward.z*dir)
    const turn=heading-model.rotation.y
    model.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(reduced?1:1-Math.exp(-11*dt))
    target.y=.07+(reduced?0:.04*Math.sin(clock.elapsedTime*3.1))
    model.position.lerp(target,reduced?1:1-Math.exp(-13*dt))
  })
  return <group ref={rig} position={[0,.05,3.32]} onClick={e=>{ e.stopPropagation(); onSelect() }}>
    {[-1,1].map(s=><group key={s} position={[s*.42,0,0]}>
      <mesh castShadow><boxGeometry args={[.22,.31,1.54]}/><meshStandardMaterial color="#ff9f19"/></mesh>
      <mesh position={[0,.1,0]}><boxGeometry args={[.24,.09,1.1]}/><meshStandardMaterial color="#fff4d3"/></mesh>
      <mesh position={[0,.33,.13]}><boxGeometry args={[.13,.14,.16]}/><meshStandardMaterial color="#ff654b"/></mesh>
    </group>)}
    <mesh castShadow><boxGeometry args={[.78,.23,1.18]}/><meshStandardMaterial color="#183c51"/></mesh>
    <mesh castShadow position={[0,.24,-.24]}><boxGeometry args={[.77,.43,.72]}/><meshStandardMaterial color="#fff6d8"/></mesh>
    <mesh position={[0,.47,-.24]}><boxGeometry args={[.82,.1,.76]}/><meshStandardMaterial color="#0eb3ac"/></mesh>
    <mesh position={[0,.32,.13]}><boxGeometry args={[.6,.18,.04]}/><meshStandardMaterial color="#16324b"/></mesh>
    <mesh position={[0,.65,-.26]}><cylinderGeometry args={[.024,.024,.4,6]}/><meshStandardMaterial color="#234765"/></mesh>
    <mesh position={[0,.86,-.26]}><sphereGeometry args={[.09,7,5]}/><meshStandardMaterial color="#ff582f"/></mesh>
    {cycle>.46&&<mesh position={[0,.2,.4]} rotation={[.3,.3,.2]}><dodecahedronGeometry args={[.29]}/><meshStandardMaterial flatShading color="#b381cd"/></mesh>}
    {!reduced&&[0,1,2].map(n=><mesh key={n} position={[0,-.013,-.97-.26*n]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.57+.12*n,.64+.12*n,18,1,Math.PI*.2,Math.PI*.6]}/><meshBasicMaterial transparent opacity={.75-n*.2} color="#e2ffff" depthWrite={false}/>
    </mesh>)}
  </group>
}
class SceneGuard extends Component<{children:ReactNode; fail:()=>void},{failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.fail()}
  render(){return this.state.failed?null:this.props.children}
}
function HandleLoss({onFailure}:{onFailure:()=>void}){
  const canvas=useThree(s=>s.gl.domElement)
  useEffect(()=>{
    const lost=(e:Event)=>{e.preventDefault();onFailure()}
    canvas.addEventListener('webglcontextlost',lost)
    return ()=>canvas.removeEventListener('webglcontextlost',lost)
  },[canvas,onFailure])
  return null
}
export function World(props:WorldProps){
  const {game,low,reduced,onZone,onSelect,onFailure}=props
  const scale=seaScale(game.level)
  return <SceneGuard fail={onFailure}><Canvas orthographic camera={{position:[8,8.82,12],near:.1,far:90,zoom:60}}
      shadows={low?false:{type:THREE.PCFSoftShadowMap}} dpr={low?1:[1,1.65]}
      gl={{antialias:!low, alpha:false, powerPreference:low?'low-power':'high-performance',toneMapping:THREE.NoToneMapping}}
      fallback={<button className="no-gl" onClick={onFailure}>WebGL no disponible · Recuperar vista</button>}>
    <HandleLoss onFailure={onFailure}/>
    <color attach="background" args={['#22c0ce']}/>
    <hemisphereLight args={['#fff9e8','#93d1e5',1.65]}/>
    <directionalLight position={[6,10,2]} color="#fff1d2" intensity={2.2} castShadow={!low}
      shadow-mapSize={[2048,2048]} shadow-camera-left={-11} shadow-camera-right={11}
      shadow-camera-bottom={-10} shadow-camera-top={10} shadow-camera-near={.3}
      shadow-camera-far={32} shadow-normalBias={.018} shadow-bias={-.0002}/>
    <Framing zoom={props.zoom} reduced={reduced} level={game.level}/>
    <DropRay level={game.level} dropRef={props.dropRef}/>
    <group scale={scale}>
      <Ocean game={game} reduced={reduced} low={low} onZone={onZone}
        dragging={props.dragging} onGrab={props.onGrab} blocked={props.building}/>
      <group rotation-y={coastBearing}>
        <Coast game={game} reduced={reduced} building={props.building} dragging={props.dragging} onFeature={props.onCoast} onSlot={props.onSlot} onGrab={props.onGrab}/>
        {props.activeDrop==='coast'&&<mesh position={[coastX,.7,coastZ]} rotation-x={-Math.PI/2}>
          <ringGeometry args={[2.41,2.52,10,1,.1]}/><meshBasicMaterial color="#c0ffbc" depthWrite={false}/>
        </mesh>}
      </group>
      {game.owned.D&&<Skimmer game={game} reduced={reduced} onSelect={()=>onZone(view(game).route)}/>}
    </group>
    <Platform game={game} reduced={reduced} onSelect={onSelect} onSlot={props.onSlot} building={props.building}/>
    {props.activeDrop==='raft'&&<mesh position-y={.75} rotation-x={-Math.PI/2}>
      <planeGeometry args={[grid(game.level).cols*2.25,grid(game.level).rows*2.25]}/>
      <meshBasicMaterial color="#a6ffba" transparent opacity={.3} depthWrite={false}/>
    </mesh>}
  </Canvas></SceneGuard>
}
