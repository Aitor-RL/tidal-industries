import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, type BufferGeometry, type Group, type Mesh } from 'three'
import { intervalMs, type Game } from '../domain/game'
import {
  cargo, crane, cylinderUpgrade, dipNet, dock, gangway, hookX, hookZ,
  pontoon, pressHead, recyclingLine, sonar, turbine, workshop,
} from './machines'

interface PlatformProps {
  game: Game
  reduced: boolean
  onSelect: () => void
}

function Assembly({ make }: { make: () => BufferGeometry }) {
  const geometry = useMemo(make,[make])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={.81} />
    </mesh>
  )
}

function SignalFlag({ reduced }: { reduced: boolean }) {
  const cloth = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (cloth.current) cloth.current.rotation.y = reduced ? 0 : .18*Math.sin(clock.elapsedTime*3.1)
  })
  return (
    <group ref={cloth} position={[-.538,3.588,-1.959]}>
      <mesh position={[-.242,0,0]} castShadow>
        <boxGeometry args={[.485,.26,.025]} />
        <meshStandardMaterial color="#ff5924" />
      </mesh>
      <mesh position={[-.146,0,0]}>
        <boxGeometry args={[.077,.263,.028]} />
        <meshStandardMaterial color="#fff4d5" />
      </mesh>
    </group>
  )
}

export function Platform({ game, reduced, onSelect }: PlatformProps) {
  const root = useRef<Group>(null)
  const cable = useRef<Mesh>(null)
  const net = useRef<Group>(null)
  const ram = useRef<Group>(null)
  const rotor = useRef<Group>(null)
  const radar = useRef<Group>(null)
  const { owned } = game
  const poweredPress = owned.T || game.module === 'C'
  const poweredSonar = owned.T || game.module === 'S'

  // Follow the worker's cycle. Animations never advance the economic clock.
  useFrame(({clock}, dt) => {
    const time = clock.elapsedTime
    const cycle = (game.ms % intervalMs) / intervalMs
    const lifting = Math.sin(Math.PI * cycle) ** 2
    const active = game.armed || owned.D
    if (root.current) {
      root.current.position.y = reduced ? 0 : .021*Math.sin(time*1.41)
      root.current.rotation.z = reduced ? 0 : .0039*Math.sin(time*1.17)
    }
    if (net.current && cable.current) {
      const height = owned.D ? 3.35 : game.armed ? 2.45-lifting*1.32 : 2.45
      const y = reduced ? 2.45 : MathUtils.damp(net.current.position.y,height,8,dt)
      net.current.position.y = y
      net.current.rotation.y = reduced ? 0 : .18*Math.sin(time*1.46)
      cable.current.position.y = (3.95+y)/2
      cable.current.scale.y = 3.95-y
    }
    if (ram.current) {
      const stroke = poweredPress ? .323 : .236
      const target = active && !reduced ? 1-stroke*Math.sin(cycle*Math.PI*2)**8 : 1
      ram.current.position.y = MathUtils.damp(ram.current.position.y,target,17,dt)
    }
    if (rotor.current && !reduced) rotor.current.rotation.y += dt*1.84
    if (radar.current && !reduced && poweredSonar) radar.current.rotation.y += dt*.86
  })

  return (
    <group ref={root} onClick={event => {event.stopPropagation(); onSelect()}}>
      <Assembly make={pontoon} />
      <Assembly make={workshop} />
      <Assembly make={cargo} />
      <Assembly make={crane} />
      <SignalFlag reduced={reduced} />
      <mesh ref={cable} position={[hookX,3.2,hookZ]} castShadow>
        <cylinderGeometry args={[.025,.025,1,6]} />
        <meshStandardMaterial color="#152b3f" />
      </mesh>
      <group ref={net} position={[hookX,2.45,hookZ]}>
        <Assembly make={dipNet} />
      </group>
      <group position={[2.044,.61,.596]}>
        <Assembly make={recyclingLine} />
        <group ref={ram} position={[0,1,0]}>
          <Assembly make={pressHead} />
        </group>
        {owned.C && <>
          <Assembly make={cylinderUpgrade} />
          <mesh position={[.85,1.357,.248]}>
            <boxGeometry args={[.129,.087,.134]} />
            <meshBasicMaterial color={poweredPress ? '#56ffc4' : '#29505e'} />
          </mesh>
        </>}
        {game.raw > 0 && (
          <mesh position={[0,1.892,0]} castShadow>
            <dodecahedronGeometry args={[.265+game.raw*.009,0]} />
            <meshStandardMaterial color="#926fa8" flatShading />
          </mesh>
        )}
      </group>
      {owned.D && <Assembly make={dock} />}
      {owned.E && <Assembly make={gangway} />}
      {owned.S && (
        <group ref={radar} position={[.711,2.634,-1.673]}>
          <Assembly make={sonar} />
        </group>
      )}
      {owned.T && (
        <group position={[2.58,.613,-1.272]}>
          <mesh castShadow receiveShadow position={[0,.157,0]}>
            <cylinderGeometry args={[.484,.608,.314,10]} />
            <meshStandardMaterial color="#254864" flatShading />
          </mesh>
          <mesh castShadow position={[0,1.01,0]}>
            <cylinderGeometry args={[.114,.242,1.422,8]} />
            <meshStandardMaterial color="#fff6e2" flatShading />
          </mesh>
          <group ref={rotor} position={[0,1.661,0]}>
            <Assembly make={turbine} />
          </group>
        </group>
      )}
    </group>
  )
}
