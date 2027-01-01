import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, type BufferGeometry, type Group, type Mesh, type MeshBasicMaterial } from 'three'
import { expansionCost, grid, maxLevel, roadConnected, slotsFor, type Game, type Machine, type Kind } from '../domain/game'
import { bearing, deckWorldX, deckWorldZ, seaScale } from './layout'
import { Forest, House, Road, exits } from './Parcels'
import {
  buildMark, cellPosition, crane, cylinderUpgrade, deckTile, depot, grapple, pitch,
  pontoon, pressHead, recyclingLine, salvage, terminal,
} from './machines'

interface PlatformProps {
  game: Game
  reduced: boolean
  onSelect: () => void
  building: boolean
  onSlot: (slot: number) => void
}

function Assembly({ make, glow }: { make: () => BufferGeometry; glow?: string }) {
  const geometry = useMemo(make,[make])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} castShadow={!glow} receiveShadow={!glow}>
      {glow ? <meshBasicMaterial color={glow} /> : <meshStandardMaterial vertexColors roughness={.73} />}
    </mesh>
  )
}

// Fixed indices allow moves and expansion without remounting every tile.
function place(slot:number,cols:number,rows:number) {
  const col=slot%5, row=Math.floor(slot/5)
  const x=cellPosition(col,cols), z=cellPosition(row,rows)
  const distances=[col,cols-1-col,row,rows-1-row]
  const gap=Math.min(...distances)
  const angle=cols===1 ? -Math.PI/2 : [Math.PI,0,Math.PI/2,-Math.PI/2][distances.indexOf(gap)]
  return {x,z,angle,reach:2.41+gap*pitch}
}

type ModelProps = {
  kind:Kind
  reduced?:boolean
  machine?:Machine
  game?:Game
  angle?:number
  reach?:number
  ms?:number
}

// Shared by the build catalogue and live deck, with the pivot at deck height.
export function MachineModel({kind,reduced=false,machine,game,angle=Math.PI,reach=2.41,ms=0}:ModelProps) {
  const wire=useRef<Mesh>(null)
  const hook=useRef<Group>(null)
  const contents=useRef<Group>(null)
  const head=useRef<Group>(null)
  const bale=useRef<Mesh>(null)
  const speed=machine?.speed ?? 1, capacity=machine?.capacity ?? 1
  const base=useCallback(()=>{
    if (kind==='depot') return depot(capacity)
    if (kind==='crane') return crane(reach,speed,capacity)
    return recyclingLine()
  },[kind,reach,speed,capacity])
  const active=!!machine?.due
  const phase=machine && active
    ? MathUtils.clamp((ms-machine.started)/Math.max(1,machine.due-machine.started),0,1)
    : 0
  useFrame((_,dt)=>{
    if (wire.current && hook.current && contents.current) {
      // Lower the grapple to the sea, then recover the visible cargo.
      const dip = MathUtils.smoothstep(phase,.035,.43)-MathUtils.smoothstep(phase,.54,.902)
      const target = 1.694-(reduced?0:dip*1.859)
      const y=MathUtils.damp(hook.current.position.y,target,17,dt)
      hook.current.position.y=y
      hook.current.rotation.y=reduced?0:dip*1.39
      wire.current.position.y=(2.169+y)/2
      wire.current.scale.y=2.169-y
      contents.current.visible=!!machine?.cargo || (active && phase>.453 && phase<.98)
    }
    if (head.current && bale.current) {
      const down = reduced ? 0 : Math.sin(phase*Math.PI)**6
      head.current.position.y=MathUtils.damp(head.current.position.y,1.05-.339*down,17,dt)
      bale.current.visible=active && phase>.54
      bale.current.position.z=reduced ? .88 : .51+MathUtils.smoothstep(phase,.58,.96)*.67
    }
  })
  if(kind==='forest') return <Forest machine={machine} ms={ms} reduced={reduced}/>
  if(kind==='house') return <House workers={machine?.workers??0}/>
  if(kind==='road') return <Road mask={game&&machine?exits(game,machine.slot):5} connected={game&&machine?roadConnected(game,machine.slot):true}/>
  if(kind==='depot') return <Assembly make={base}/>
  if(kind==='crane') return (
    <group rotation={[0,angle,0]}>
      <Assembly make={base}/>
      <mesh position={[reach,1.94,0]} ref={wire}>
        <cylinderGeometry args={[.023,.023,1,6]}/>
        <meshStandardMaterial color="#152b3f"/>
      </mesh>
      <group ref={hook} position={[reach,1.694,0]}>
        <Assembly make={grapple}/>
        <group ref={contents} visible={false} scale={1+Math.min(5,capacity-1)*.063}>
          <Assembly make={salvage}/>
        </group>
      </group>
    </group>
  )
  return (
    <group position={[-.047,0,-.264]} scale={.932}>
      <Assembly make={base}/>
      <group ref={head} position={[0,1.05,0]}>
        <Assembly make={pressHead}/>
      </group>
      <mesh ref={bale} visible={false} position={[0,.609,.55]} castShadow>
        <boxGeometry args={[.647,.122,.41]}/>
        <meshStandardMaterial color="#72e6d9"/>
      </mesh>
      {capacity>1 && <Assembly make={cylinderUpgrade}/>}
      {Array.from({length:Math.floor(speed/2)},(_,i)=>
        <mesh key={i} position={[-.754,.661+i*.115,.201]}>
          <boxGeometry args={[.08,.06,.394]}/><meshBasicMaterial color="#60fff1"/>
        </mesh>)}
    </group>
  )
}

function ConstructionMark({highlight, reduced}:{highlight:boolean; reduced:boolean}) {
  const cross=useRef<Group>(null)
  const fill=useRef<MeshBasicMaterial>(null)
  useFrame(({clock})=>{
    if (!cross.current) return
    const blink=reduced?0:Math.sin(clock.elapsedTime*3.4)
    cross.current.position.y=highlight ? .194+.035*blink : .064
    if (fill.current) fill.current.opacity=.64+.071*blink
  })
  return <>
    {highlight && <>
      <mesh position={[0,.052,0]} rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[1.899,1.899]}/>
        <meshBasicMaterial ref={fill} color="#00c8c0" transparent opacity={.64} depthWrite={false}/>
      </mesh>
      <group position={[0,.082,0]}><Assembly make={buildMark} glow="#52fff2"/></group>
    </>}
    <group ref={cross} scale={highlight ? 1 : .543} position={[0,.064,0]}>
      <mesh>
        <boxGeometry args={[.709,.023,.145]}/>
        <meshBasicMaterial color={highlight?'#ffffff':'#8ba9ae'}/>
      </mesh>
      <mesh position={[0,.001,0]}>
        <boxGeometry args={[.145,.023,.709]}/>
        <meshBasicMaterial color={highlight?'#ffffff':'#8ba9ae'}/>
      </mesh>
    </group>
  </>
}

function Cell({slot,game,building,reduced,onSlot}:Omit<PlatformProps,'onSelect'> & {slot:number}) {
  const [hover,setHover]=useState(false)
  const {cols,rows}=grid(game.level)
  const {x,z,angle,reach}=place(slot,cols,rows)
  const machine=game.machines.find(m=>m.slot===slot)
  const highlight=hover || (building && !machine)
  return (
    <group position={[x,.613,z]}
      onPointerDown={e=>e.stopPropagation()}
      onClick={e=>{e.stopPropagation();onSlot(slot)}}
      onPointerOver={e=>{e.stopPropagation();setHover(true)}}
      onPointerOut={()=>setHover(false)}>
      <mesh position-y={.037} rotation-x={-Math.PI/2}>
        <planeGeometry args={[pitch,pitch]}/><meshBasicMaterial visible={false}/>
      </mesh>
      <Assembly make={deckTile}/>
      {machine ?
        <>
          <group position={[0,.043,0]}>
            <MachineModel key={machine.id} kind={machine.kind} machine={machine} game={game}
              ms={game.ms} angle={angle} reach={reach} reduced={reduced}/>
          </group>
          {highlight && <group position={[0,.068,0]}><Assembly make={buildMark} glow="#13d8cc"/></group>}
        </> : <ConstructionMark highlight={highlight} reduced={reduced}/>}
    </group>
  )
}

function Deck({ game, reduced, onSelect, building, onSlot }: PlatformProps) {
  const root=useRef<Group>(null)
  const flag=useRef<Group>(null)
  const lamp=useRef<MeshBasicMaterial>(null)
  const {cols,rows}=grid(game.level)
  const slots=useMemo(()=>slotsFor(game.level),[game.level])
  const hull=useCallback(()=>pontoon(cols,rows,slots),[cols,rows,slots])
  const processing=game.processingUntil>game.ms
  useFrame(({clock})=>{
    const time=clock.elapsedTime
    if(root.current){
      root.current.position.y=reduced?0:.024*Math.sin(1.37*time)
      root.current.rotation.z=reduced?0:.004*Math.sin(1.14*time)
    }
    if(flag.current) flag.current.rotation.y=reduced?0:.171*Math.sin(time*3.3)
    if(lamp.current) lamp.current.opacity=processing&&!reduced ? .69+.31*Math.cos(time*12) : 1
  })
  return (
    <group ref={root} onClick={e=>{e.stopPropagation(); onSelect()}}>
      <Assembly make={hull}/>
      <group position={[.1-cols*pitch/2,1.775,-.176-rows*pitch/2]} ref={flag}>
        <mesh position={[-.26,0,0]} castShadow>
          <boxGeometry args={[.522,.254,.029]}/><meshStandardMaterial color="#ff5825"/>
        </mesh>
        <mesh position={[-.165,0,0]}>
          <boxGeometry args={[.076,.254,.034]}/><meshStandardMaterial color="#fff4d5"/>
        </mesh>
      </group>
      <group position={[cols*rows===slots.length ? 0 : cellPosition(0,cols),.599,rows*pitch/2+.24]}>
        <Assembly make={terminal}/>
        <mesh position={[0,.321,.299]}>
          <boxGeometry args={[.488,.053,.024]}/>
          <meshBasicMaterial ref={lamp} transparent color={processing?'#fff16d':game.stock?'#54ffdb':'#428ba9'}/>
        </mesh>
      </group>
      {slots.map(slot=><Cell key={slot} slot={slot} game={game} reduced={reduced} building={building} onSlot={onSlot}/>)}
    </group>
  )
}

function Expansion({game,onExpand}:{game:Game;onExpand:()=>void}) {
  const [hover,setHover]=useState(false)
  const available=game.cash>=expansionCost(game)
  const slot=slotsFor(game.level+1).at(-1)!
  const {cols,rows}=grid(game.level)
  const {x,z}=place(slot,cols,rows)
  const edge=available?'#ffe55a':'#e3faff'
  return <group position={game.level?[x,.38,z]:[3.24,.29,.55]}
      onPointerDown={e=>e.stopPropagation()}
      onClick={e=>{e.stopPropagation();onExpand()}}
      onPointerOver={e=>{e.stopPropagation();setHover(true)}}
      onPointerOut={()=>setHover(false)}>
    <mesh rotation-x={-Math.PI/2}>
      <planeGeometry args={[pitch,pitch]}/>
      <meshBasicMaterial color={available?'#ff9b0e':'#066f88'} transparent opacity={hover ? .8 : .57} depthWrite={false}/>
    </mesh>
    <group position-y={.033}><Assembly make={buildMark} glow={edge}/></group>
    <group position-y={.25} rotation-y={bearing} scale={hover?1.13:1}>
      <mesh position-y={.18}>
        <torusGeometry args={[.227,.061,6,12,Math.PI]}/><meshBasicMaterial color={edge}/>
      </mesh>
      <mesh><boxGeometry args={[.751,.422,.26]}/><meshBasicMaterial color={edge}/></mesh>
      <mesh position-z={.14}><boxGeometry args={[.107,.197,.038]}/><meshBasicMaterial color="#164964"/></mesh>
    </group>
  </group>
}

export function Platform({onExpand,...props}:PlatformProps & {onExpand:()=>void}) {
  const {game,building}=props
  const scale=seaScale(game.level)
  return <>
    {game.level===0&&game.earned>0&&!building&&<Expansion game={game} onExpand={onExpand}/>}
    {game.level>0&&<group position={[deckWorldX*scale,0,deckWorldZ*scale]}>
      <Deck {...props}/>
      {!building&&game.level<maxLevel&&<Expansion game={game} onExpand={onExpand}/>}
    </group>}
  </>
}
