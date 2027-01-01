import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { pickupAmount, type Game, type Zone } from '../domain/game'
import { bearing, deckWorldX, deckWorldZ, island, raftSize, seaScale } from './layout'
import { headland, reefs, Scenery, seaweed, Model } from './nature'

type OceanProps = {
  game: Game
  low: boolean
  reduced: boolean
  onZone: (zone: Zone) => void
  onGrab: (index: number, x: number, y: number, pointerId: number) => void
  dragging: number | null
  blocked: boolean
}

// The island grouping is laid out in the horizontal plane of the camera.
const markers: Record<Zone, [number, number, number]> = {
  A: [-6.552,0,-3.12],
  B: [5.797,0,-2.926],
}
const surfaceVertex = `
  uniform float seaSize;
  varying vec2 world;
  void main() {
    vec4 p = modelMatrix * vec4(position, 1.);
    world = p.xz / seaSize;
    gl_Position = projectionMatrix * viewMatrix * p;
  }
`

const surfaceFragment = `
  uniform float seconds;
  uniform vec2 restored;
  uniform vec2 strong;
  uniform vec2 a;
  uniform vec2 b;
  uniform vec2 halfRaft;
  uniform vec2 deck;
  uniform vec2 islandCenter;
  varying vec2 world;

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
               mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x), f.y);
  }

  // Shoreline of a rock cluster, including its outlying sand shelf.
  float bank(vec2 p, vec2 c, vec2 radius) {
    return (length((p-c)/radius) - 1.) * radius.y;
  }

  // Tiny scattered horizontal brushstrokes with a sun glint on some crests.
  float glints(vec2 p, float t) {
    p += vec2(.15 * t, 0.);
    vec2 cell = floor(p);
    float r = hash(cell);
    vec2 f = fract(p)-.5 + .52 * (vec2(r, fract(r*17.))-.5);
    float phase = .5 + .5 * sin(33.*r+t*(1.55+.8*r));
    float stroke = abs(f.x) + 4.9 * abs(f.y+.007*sin(f.x*13.));
    float line = 1.-smoothstep(.055+.125*phase,.115+.125*phase,stroke);
    float star = max(0.,1.-abs(f.x*68.)-abs(f.y*5.));
    return (line+star*step(.91,r)*1.8)*phase*phase*smoothstep(.35,.76,r);
  }

  // Follow the current in towards the collection buoy.
  float current(vec2 q, float t, float side) {
    float along = .52 * q.x * side - .854 * q.y;
    float across = abs(.854 * q.x + .52 * q.y * side);
    float fade = smoothstep(.5,.91,along) * (1.-smoothstep(2.,2.8,along));
    float stroke = abs(fract(along * 2. + t*.91 - across * .93) - .5);
    return (1.-smoothstep(.049,.119,stroke)) * fade * (1.-smoothstep(.21,.26,across));
  }

  void main() {
    vec2 p = mat2(.83205,.5547,-.5547,.83205)*world;
    float t = seconds;
    float bankDist = bank(p,vec2(2.1,-6.18),vec2(1.46,1.04));
    bankDist = min(bankDist,length(p-islandCenter)-2.76);
    bankDist = min(bankDist,bank(p,vec2(-8.37,6.96),vec2(1.44,.95)));
    bankDist = min(bankDist,bank(p,vec2(9.7,5.86),vec2(1.63,1.08)));
    bankDist = min(bankDist,bank(p,vec2(8.98,-6.17),vec2(1.37,.96)));
    bankDist = min(bankDist,bank(p,vec2(-9.33,-5.52),vec2(1.18,.74)));
    bankDist = min(bankDist,bank(p,vec2(-4.18,-9.34),vec2(.78,.56)));
    bankDist = min(bankDist,bank(p,vec2(5.67,10.96),vec2(.72,.52)));
    bankDist = min(bankDist,bank(abs(p),vec2(12.85,.35),vec2(1.43,.97)));
    float inletA = length(p-a);
    float inletB = length(p-b);
    float garden = max(restored.x * (1.-smoothstep(.4,2.4,inletA)),
                       restored.y * (1.-smoothstep(.4,2.4,inletB)));

    float shelf = noise(p * .31);
    float shade = noise(p * .65 + 14.);
    float shoal = 1.-smoothstep(.04,2.65,bankDist + .64*(shelf-.5) + .42*(shade-.5));
    float width = length((p-vec2(.6,-1.4))*vec2(.083,.082));
    float lagoon = clamp(1.0-width*.88+(shelf-.52)*.58,0.,1.);
    vec3 water = mix(vec3(.015,.463,.71),vec3(.035,.81,.851),lagoon);
    water += vec3(.016,.03,.021) * (shade-.5);
    water = mix(water, vec3(.084,.851,.834), shoal*.67);
    water = mix(water, vec3(.47,.956,.852), max(shoal*shoal,.89*garden));

    vec2 wave = p * vec2(.78,1.66);
    float drift = noise(wave * 1.43 + vec2(.31*t, .23*t));
    float swell = noise(wave * 2.4 + vec2(-.39*t, .19*t));
    float chop = drift*.51+swell*.49;
    water += vec3(.018,.035,.037) * (smoothstep(.42,.46,chop)-.45);
    water += vec3(.023,.037,.046) * (smoothstep(.60,.62,chop)-.25);
    #ifndef SIMPLE_WATER
      // Cel-shaded facets crossing under the surface.
      vec2 mesh = p * 3.8 + drift * 1.5;
      float rays = sin(mesh.x+.5*t+sin(mesh.y*.91)) +
                   cos(mesh.y+.61*t+.77*sin(mesh.x));
      water += .108 * vec3(.56,1.,.75) * (shoal + .18 + .5*garden) *
        (1.-smoothstep(.03,.16,abs(rays-.4)));
      water += .38 * glints(p*vec2(1.54,2.6)+.38,t*.76);
    #endif

    vec2 d = abs(world-deck) - halfRaft + .16;
    float hull = length(max(d,0.)) + min(max(d.x,d.y),0.) - .16;
    float buoy = min(inletA,inletB)-.29;
    water *= 1.-.39*(1.-smoothstep(-.06,.87,hull+.15*(swell-.5)));
    water *= 1.-.21*(1.-smoothstep(-.01,.5,buoy));

    float coast = min(min(bankDist,buoy),hull);
    float edge = coast + (chop-.45)*.38;
    float surf = 1.-smoothstep(.018,.064,abs(edge-.085-.039*sin(2.55*t)));
    float ripple = abs(edge-.36-.12*sin(2.15*t+shelf*5.));
    float recede = (1.-smoothstep(.013,.05,ripple))*smoothstep(.41,.69,drift);
    water = mix(water,vec3(.89,1.,.986),max(surf*(.32+.54*swell),recede*.67));
    float froth = smoothstep(.765,.844,chop);
    water = mix(water,vec3(.84,.99,1.),froth*.39);
    water += glints(p*vec2(.73,1.29),t)*.78;
    float flow = max(strong.x * current(p-a,t,-1.),strong.y * current(p-b,t,1.));
    water = mix(water, vec3(.87,1.,1.), .79*flow);
    gl_FragColor = vec4(pow(clamp(water,0.,1.),vec3(2.2)),1.);
    #include <colorspace_fragment>
  }
`

function Surface({low, reduced, game}: Pick<OceanProps, 'low'|'reduced'|'game'>) {
  const uniforms = useMemo(() => ({
    seconds: {value: 0},
    seaSize: {value: 1},
    halfRaft: {value: new THREE.Vector2()},
    deck: {value: new THREE.Vector2(deckWorldX,deckWorldZ)},
    islandCenter: {value: new THREE.Vector2()},
    restored: {value: new THREE.Vector2()},
    strong: {value: new THREE.Vector2()},
    a: {value: new THREE.Vector2(markers.A[0],markers.A[2])},
    b: {value: new THREE.Vector2(markers.B[0],markers.B[2])},
  }), [])
  const {width, depth} = raftSize(game.level)
  const shore = island(game.level)
  const scale = seaScale(game.level)
  useFrame((_, dt) => {
    uniforms.seaSize.value = scale
    uniforms.islandCenter.value.set(shore.x,shore.z)
    if (game.level) uniforms.halfRaft.value.set(.5 * width / scale, .5 * depth / scale)
    else uniforms.halfRaft.value.setScalar(-10)
    if (!reduced) uniforms.seconds.value += Math.min(dt, .05)
    uniforms.restored.value.set(Number(game.reefs.A === 'done'), Number(game.reefs.B === 'done'))
    const active = game.owned.E && game.reefs[game.strong] !== 'resting'
    uniforms.strong.value.set(Number(active && game.strong==='A'), Number(active && game.strong==='B'))
  })
  return <>
    <mesh rotation-x={-Math.PI/2}>
      <planeGeometry args={[124,124]}/>
      <shaderMaterial
        key={low ? 'low' : 'standard'}
        vertexShader={surfaceVertex} fragmentShader={surfaceFragment}
        uniforms={uniforms} defines={low ? {SIMPLE_WATER:1} : {}}
        toneMapped={false}
      />
    </mesh>
    {!low && <mesh rotation-x={-Math.PI/2} position-y={.004} receiveShadow>
      <planeGeometry args={[48,48]}/>
      <shadowMaterial transparent color="#053059" opacity={.38} depthWrite={false}/>
    </mesh>}
  </>
}

function Beacon({on, reduced}: {on: boolean; reduced: boolean}) {
  const lamp = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (lamp.current && !reduced) lamp.current.rotation.y += dt * .64
  })
  return <group position={[2.1, 0, -6.18]}>
    <Scenery draw={headland} />
    {on && <group position={[.13, 1.66, 0]} ref={lamp}>
      <mesh>
        <cylinderGeometry args={[.221,.221,.28,10]}/>
        <meshBasicMaterial color="#fff79e" toneMapped={false}/>
      </mesh>
      <mesh>
        <sphereGeometry args={[.38,12,8]}/>
        <meshBasicMaterial transparent opacity={.3} color="#ffce30" depthWrite={false}/>
      </mesh>
      <mesh position-x={1.495} rotation-z={Math.PI/2}>
        <cylinderGeometry args={[.08,.56,2.78,12,1,true]}/>
        <meshBasicMaterial transparent opacity={.136} color="#ffed96"
          depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide}/>
      </mesh>
    </group>}
  </group>
}

const ink = '#204464'
const cream = '#fff9e6'
const orange = '#ff682f'

function marker(zone: Zone, resting: boolean, done: boolean, active: boolean) {
  return (m: Model) => {
    const hue = done ? '#3dce84' : resting ? '#fa4740' : zone === 'A' ? orange : '#ffd039'
    m.round(ink, [0,.02,0], .35,.34,.15)
    m.round(hue, [0,.17,0], .234,.344,.17)
    m.round(cream, [0,.287,0], .19,.23,.08)
    m.round(hue, [0,.401,0], .098,.19,.15)
    m.round(ink, [0,.66,0], .037,.051,.412)
    const edges = zone === 'A' ? 3 : 4
    const angle: [number, number, number] = [Math.PI / 2, Math.PI/edges, 0]
    m.round(ink, [0,.946,0], .307,.307,.095,angle,edges)
    m.round(cream, [0,.946,.051], .272,.272,.017,angle,edges)
    m.round(hue, [0,.946,.068], .209,.209,.017,angle,edges)
    if (active) {
      m.round(ink,[0,.624,0],.112,.112,.052)
      m.round('#f6ff6a',[0,.683,0],.09,.09,.078)
    }
  }
}

function preserve(m: Model) {
  const radius = 1.36
  for (let i = 0; i < 24; i++) {
    const angle = i * Math.PI / 12
    const x = Math.sin(angle) * radius
    const z = Math.cos(angle) * radius
    m.box(ink,[x,.04,z],[.36,.033,.033],[0,angle,0])
    m.round(i % 2 === 0 ? '#ff5b53' : cream, [x,.078,z], .073,.073,.204,
      [0,angle,Math.PI/2], 7)
  }
}

function restoredReef(m: Model) {
  for (const [x,z,r] of [[-.68,.042,.418],[-.98,.17,.285],[.7,-.34,.34],[1.02,-.24,.18]]) {
    m.facet('#18858c',[x,-.036,z],[r,.51*r,r*.83])
    seaweed(m,x,.283*r,z,r*1.31)
    m.facet('#f99667',[x+.1,.102*r,z+.6*r],[r*.3,.43*r,r*.29])
    m.facet('#fc776f',[x-.066,.12*r,z+.6*r],[r*.28,.56*r,r*.28])
  }
  // Filter basket on the front of the buoy.
  m.box('#8c583a',[0,.074,.54],[.528,.142,.318])
  for (let i = -2; i < 3; i++) m.box('#e5a749',[i*.11,.135,.54],[.06,.058,.33])
}

function Drift({children, phase, reduced}: {
  children: ReactNode
  phase: number
  reduced: boolean
}) {
  const root = useRef<THREE.Group>(null)
  useFrame(({clock}) => {
    const obj = root.current
    if (!obj || reduced) return
    const t = clock.elapsedTime
    obj.position.y = Math.sin(2.42*t + phase) * .029
    obj.rotation.x = Math.cos(1.48*t + phase) * .062
    obj.rotation.z = Math.cos(1.32*t + 1.6*phase) * .047
  })
  return <group ref={root}>{children}</group>
}

function Ripples({strong, reduced}: {strong: boolean; reduced: boolean}) {
  const ripple = useRef<THREE.Mesh>(null)
  const material = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(({clock}) => {
    if (!ripple.current || !material.current) return
    const p = reduced ? .2 : (clock.elapsedTime * (strong ? .62 : .28)) % 1
    ripple.current.scale.setScalar(.43 + p * (strong ? .69 : .39))
    material.current.opacity = (1-p) * (strong ? .96 : .66)
  })
  return <mesh ref={ripple} rotation-x={-Math.PI/2} position-y={.014}>
    <ringGeometry args={[.971,1,40,1,0,Math.PI*1.85]}/>
    <meshBasicMaterial ref={material} color="#e5ffff" transparent depthWrite={false}/>
  </mesh>
}

function Buoy({zone, game, reduced, onZone}: Pick<OceanProps, 'game'|'reduced'|'onZone'> & {zone: Zone}) {
  const left = zone === 'A'
  const state = game.reefs[zone]
  const closed = state === 'resting'
  const done = state === 'done'
  const strong = !closed && game.owned.E && game.strong === zone
  const buoy = useMemo(() => marker(zone, closed, done, strong), [zone,closed,done,strong])
  return <group position={markers[zone]}
    onClick={e => {e.stopPropagation(); onZone(zone)}}
    onPointerOver={e => {e.stopPropagation(); document.body.style.cursor = 'pointer'}}
    onPointerOut={() => {document.body.style.cursor = ''}}>
    <mesh position-y={.525}>
      <cylinderGeometry args={[.49,.57,1.31,8]}/>
      <meshBasicMaterial visible={false}/>
    </mesh>
    <Drift reduced={reduced} phase={left ? 7 : 3.2}>
      <Scenery draw={buoy} />
    </Drift>
    {!closed && <Ripples reduced={reduced} strong={strong}/>}
    {closed && <Scenery draw={preserve}/>}
    {done && <Scenery draw={restoredReef}/>}
  </group>
}

function barrel(m: Model) {
  const tilt: [number, number, number] = [0,0,-.91]
  function band(at: number, radius: number, height: number, color: string) {
    m.round(color,[Math.sin(.91)*at,.20+Math.cos(.91)*at,0],radius,radius,height,tilt,12)
  }
  band(0,.348,.875,'#ff5532')
  band(0,.352,.176,'#fff2bc')
  for (const i of [-1,1]) {
    band(.414*i,.375,.069,'#2e3459')
    band(.235*i,.358,.039,'#fcaf20')
  }
  band(.449,.303,.024,'#ff9132')
  m.round(ink,[.375,.5,.136],.067,.067,.033,tilt,8)
  m.box('#ffd043',[-.48,.087,.244],[.287,.184,.198],[.1,-.38,.26])
  m.box('#ff8681',[.241,.083,.428],[.221,.128,.116],[0,.8,.2])
}

function crate(m: Model) {
  m.box('#ad5333', [0,.135,0], [.722,.526,.634])
  for (let i = -1; i < 2; i++) {
    m.box('#ffa842', [i*.226,.414,0],[.209,.057,.606])
    m.box('#e57631', [i*.226,.181,.314],[.207,.459,.048])
  }
  for (const s of [-1,1]) {
    m.box('#ffd065', [0,.426,s*.31],[.82,.094,.084])
    m.box('#ffd065', [s*.35,.263,.315],[.101,.453,.085])
    m.box('#6b4256', [s*.196,.44,.0],[.075,.054,.642])
  }
  m.box('#ffe196', [0,.233,.35],[.641,.088,.043],[0,0,-.46])
  m.box('#ad78ff', [.514,.093,.162], [.196,.19,.207],[.43,.67,-.04])
  m.box(cream, [-.56,.027,-.036], [.19,.14,.314],[0,-.43,0])
}

function cache(m: Model) {
  const purple = '#9b49ef'
  m.box('#312759',[0,.173,0],[.824,.578,.581])
  m.box(purple,[0,.231,0],[.861,.318,.612])
  m.box('#ba8aff',[0,.478,0],[.896,.124,.643])
  for (const side of [-1,1]) {
    m.box('#66339c',[side*.27,.241,0],[.119,.61,.654])
    m.box('#f7ce49',[side*.27,.303,0],[.079,.55,.661])
    m.box('#ffe771',[0,.37,side*.341],[.224,.226,.069])
  }
  m.box('#462c62',[0,.374,.387],[.073,.099,.034])
  m.box('#fff6de',[0,.55,0],[.12,.057,.12],[0,Math.PI/4,0])
  m.facet('#ff9f3e',[-.44,.062,.36],[.188,.161,.129])
  m.facet('#fcdd43',[-.145,.044,.533],[.102,.072,.118])
}

function bottles(m: Model) {
  const tilt: [number, number, number] = [0,0,.98]
  m.round('#f0ffeb', [.052,.214,0],.232,.244,.64,tilt)
  m.round('#00bdc3', [.052,.214,0],.247,.248,.322,tilt)
  m.round('#c0f1ee', [-.279,.437,0],.108,.228,.168,tilt)
  m.round('#ff4534', [-.402,.518,0],.131,.131,.158,tilt)
  m.round('#82fa59', [.236,.103,.38],.144,.156,.415,[0,0,-1.13],9)
  m.round('#fdfbd8', [.45,.203,.38],.088,.114,.117,[0,0,-1.13],9)
  m.box('#ffd950', [-.298,.122,.238], [.302,.197,.145],[.2,.63,.1])
}

function scrap(m: Model) {
  // Battery housings and stacked, banded sheets of recycled alloy.
  for (let j = 0; j < 3; j++) {
    m.box(j===1 ? '#5472d0' : '#cce6ff', [0,.081+j*.129,0],[.839,.115,.551])
  }
  for (const side of [-1,1]) {
    m.box('#242f62',[side*.271,.2,0],[.119,.429,.579])
    m.box('#ffaa13',[side*.271,.234,0],[.073,.391,.595])
  }
  m.box('#fc5b7f',[.238,.073,.415],[.37,.153,.144],[.05,-.2,0])
  m.box('#9b65ec',[-.423,.072,.318],[.23,.187,.246],[.12,.49,.12])
  m.box('#49dff1',[0,.388,0],[.262,.073,.179])
}

const starterLocations: readonly [number,number][] = [
  [-4.95,-2.91], [-4.34,-5.95], [-5.27,.41], [-3.81,3.54], [-1.33,4.84],
  [2.74,-3.45], [4.65,-1.47], [5.18,1.34], [4.76,4.64], [.85,5.67],
]
const flotsamLocations: readonly [number,number][] = [
  [-6.61,-1.1], [4.36,-5.39], [-5.95,1.55], [-5.25,4.32], [-3.04,6.99],
  [6.68,-4.26], [6.87,-1.31], [6.96,2.38], [5.91,5.12], [-.65,7.36],
]

export const flotsamShapes = [barrel,scrap,bottles,crate,cache,bottles,cache,crate,bottles,scrap]

// A single translucent patch handles the grounding shadow, glints and ripple.
const salvageVertex = `
  varying vec2 coord;
  void main() {
    coord = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`

const salvageFragment = `
  uniform float t;
  uniform float intensity;
  uniform float reward;
  varying vec2 coord;

  float diamond(vec2 p, float r) {
    vec2 v = abs(p) * vec2(1.,.51);
    float d = pow(sqrt(v.x)+sqrt(v.y),2.);
    return 1.-smoothstep(r-.028,r+.026,d);
  }

  void main() {
    float pulse = .5+.5*sin(t*2.6);
    float d = length(coord);
    float highlight = .7 + pulse*.067;
    float band = abs(d - highlight);
    float ring = 1.-smoothstep(.013,.05,band);
    float glow = 1.-smoothstep(0.,.177,band);
    float body = 1.-smoothstep(.18,.625,d);
    float sheen = max(0.,sin(3.2*t));
    float spark = diamond(coord-vec2(.59,-.39),.087+.152*sheen);
    if(reward>2.) spark += diamond(coord-vec2(-.625,.3), .13-.05*sheen);
    vec3 rgb = mix(vec3(.012,.107,.194),vec3(.123,.985,.964),smoothstep(.32,.68,d));
    rgb = mix(rgb, vec3(.91,1.,1.),max(spark,ring));
    float alpha = max(.43*body, intensity*(.23*glow+.56*ring+spark));
    gl_FragColor = vec4(rgb,min(1.,alpha));
    #include <colorspace_fragment>
  }
`

type FloatingProps = Pick<OceanProps, 'reduced'|'blocked'|'onGrab'|'dragging'|'game'>

function Salvage({index, reduced, onGrab, disabled, subtle, scale, location}: {
  location: [number,number]
  index: number
  reduced: boolean
  disabled: boolean
  subtle: boolean
  scale: number
  onGrab: OceanProps['onGrab']
}) {
  const [x,z] = location
  const hovered = useRef(false)
  const hit = useRef<THREE.Mesh>(null)
  const model = useRef<THREE.Group>(null)
  const quantity = pickupAmount(index)
  const uniforms = useMemo(() => ({
    t: {value: index * 2.73},
    intensity: {value: 1},
    reward: {value: quantity},
  }), [index, quantity])
  useFrame(({camera, clock}, dt) => {
    // Same 44 CSS-pixel minimum even when the orthographic zoom changes.
    hit.current?.scale.setScalar(Math.max(.703,22/(camera.zoom*scale)))
    const time = reduced ? index * 2.73 : clock.elapsedTime + index * 2.73
    const lit = !disabled && hovered.current
    uniforms.t.value = time
    uniforms.intensity.value = disabled ? 0 : lit ? 1.65 : subtle ? .41 : 1.01
    if (!model.current) return
    const size = .926 + .067 * quantity + (lit ? .156 : 0)
    const obj = model.current
    obj.scale.setScalar(reduced ? size : THREE.MathUtils.damp(obj.scale.x,size,13,dt))
    obj.position.y = (lit ? .105 : 0) + (reduced ? 0 : .055*Math.sin(time*1.95))
    obj.rotation.y = (index%2 ? 1 : -1) * .44 + (reduced ? 0 : .136*Math.sin(time*.72))
    obj.rotation.z = reduced ? 0 : .093 * Math.sin(time*1.74)
    obj.rotation.x = reduced ? 0 : .091 * Math.cos(time*1.21)
  })
  const unhover = () => {
    if (hovered.current && document.body.style.cursor === 'grab') document.body.style.cursor = ''
    hovered.current = false
  }
  useEffect(() => unhover, [disabled])
  return <group position={[x,0,z]}>
    <group ref={model}><Scenery draw={flotsamShapes[index]}/></group>
    <mesh rotation-x={-Math.PI/2} position-y={.033}>
      <planeGeometry args={[2,2]}/>
      <shaderMaterial vertexShader={salvageVertex} fragmentShader={salvageFragment}
        uniforms={uniforms} transparent depthWrite={false} toneMapped={false}/>
    </mesh>
    <mesh ref={hit} position-y={.202}
      onPointerOver={e => {
        if (disabled) return
        e.stopPropagation()
        hovered.current = true
        document.body.style.cursor = 'grab'
      }}
      onPointerOut={unhover}
      onPointerDown={e => {
        const {button, isPrimary, clientX, clientY, pointerId} = e.nativeEvent
        if (disabled || button !== 0 || isPrimary === false) return
        e.stopPropagation()
        unhover()
        onGrab(index,clientX,clientY,pointerId)
      }}>
      <sphereGeometry args={[1,14,10]}/>
      <meshBasicMaterial visible={false}/>
    </mesh>
  </group>
}

function Flotsam({game,reduced,onGrab,dragging,blocked}: FloatingProps) {
  const scale = seaScale(game.level)
  const locations = game.level ? flotsamLocations : starterLocations
  return <>{locations.map((location,index) =>
    dragging !== index && game.magnetIndex !== index && game.readyAt[index] <= game.ms &&
    <Salvage key={index} index={index} scale={scale} reduced={reduced} location={location}
      disabled={blocked || dragging !== null}
      subtle={game.machines.length>0} onGrab={onGrab}/>
  )}</>
}

function fishSilhouettes() {
  const m = new Model()
  for (const [x, z, s] of [[.06,-.2,1.15],[-.38,.05,.97],[.39,.24,.81],[-.96,-.17,.77],[-.71,.42,.71]]) {
    const p = (a: number,b: number): [number,number,number] => [x+a*s,0,z+b*s]
    const blue = '#006687'
    m.face(blue,p(-.167,0),p(.063,.069),p(.178,0))
    m.face(blue,p(-.167,0),p(.063,-.069),p(.178,0))
    m.face(blue,p(-.093,0),p(-.215,.063),p(-.215,-.063))
    m.face(blue,p(-.04,-.083),p(-.04,.083),p(.07,0))
  }
  return m.finish()
}

function Shoal({x, z, phase, scale=1, reduced}: {
  x: number; z: number; phase: number; scale?: number; reduced: boolean
}) {
  const fish = useMemo(fishSilhouettes, [])
  useEffect(() => () => fish.dispose(), [fish])
  const root = useRef<THREE.Mesh>(null)
  useFrame(({clock}) => {
    if (!root.current || reduced) return
    const t = clock.elapsedTime * .313 + phase
    root.current.position.x = x + Math.sin(t) * 1.17
    root.current.position.z = z + Math.cos(t) * .79
    root.current.rotation.y = Math.atan2(.79 * Math.sin(t),1.17 * Math.cos(t)) + .142 * Math.sin(17.3 * t)
  })
  return <mesh ref={root} position={[x,.018,z]} geometry={fish} scale={scale} rotation-y={phase}>
    <meshBasicMaterial vertexColors transparent opacity={.52} side={THREE.DoubleSide} depthWrite={false}/>
  </mesh>
}

function gull(m: Model) {
  m.facet('#f6f7ee', [0,0,0], [.168,.056,.073])
  m.facet('#fffffa', [.133,.056,0], [.071,.068,.059])
  m.round('#f3a021', [.229,.059,0], 0,.031,.111,[0,0,-Math.PI/2], 5)
  m.face('#f2f4ff',[-.07,0,0],[-.242,.038,-.079],[-.242,.038,.079])
}

function wing(m: Model) {
  m.face('#ffffff',[-.082,0,0],[.112,.074,.23],[.066,0,0])
  m.face('#f6fbff',[-.082,0,0],[-.036,.051,.23],[.112,.074,.23])
  m.face('#edf5f5',[.112,.074,.23],[-.036,.051,.23],[.01,.026,.356])
  m.face('#374263',[-.036,.051,.23],[.01,.026,.356],[-.122,-.012,.464])
}

function Gull({phase, x, z, reduced}: {
  phase: number; x: number; z: number; reduced: boolean
}) {
  const root = useRef<THREE.Group>(null)
  const right = useRef<THREE.Group>(null)
  const left = useRef<THREE.Group>(null)
  useFrame(({clock}) => {
    if (!root.current || reduced) return
    const t = clock.elapsedTime * .23 + phase
    root.current.position.set(x + 4.12 * Math.sin(t), 2.67 + .43*Math.sin(t*2), z + 2.25 * Math.cos(t))
    root.current.rotation.y = Math.atan2(2.25 * Math.sin(t), 4.12 * Math.cos(t))
    root.current.rotation.x = .18 * Math.sin(t)
    const flap = .71 * Math.sin(t*34) * Math.max(Math.sin(t*3.1),0)
    if (left.current) left.current.rotation.x = -.21 + flap
    if (right.current) right.current.rotation.x = .21 - flap
  })
  return <group ref={root} position={[x,2.1,z]} scale={.65}>
    <Scenery draw={gull}/>
    <group ref={left} rotation-x={-.21}><Scenery draw={wing}/></group>
    <group ref={right} rotation-x={.21} scale-z={-1}><Scenery draw={wing}/></group>
  </group>
}

export function Ocean({game, reduced, low, onZone, onGrab, dragging, blocked}: OceanProps) {
  return <>
    <Surface game={game} low={low} reduced={reduced}/>
    <group rotation-y={bearing}>
      <Scenery draw={reefs}/>
      <Beacon on={game.owned.F} reduced={reduced}/>
      {game.owned.D&&<>
        <Buoy zone="A" game={game} onZone={onZone} reduced={reduced}/>
        <Buoy zone="B" game={game} onZone={onZone} reduced={reduced}/>
      </>}
      <Flotsam game={game} reduced={reduced} onGrab={onGrab} dragging={dragging} blocked={blocked}/>
      {!low && <>
        <Shoal x={-2.67} z={7.74} phase={.2} scale={1.18} reduced={reduced}/>
        <Shoal x={-7.47} z={1.28} phase={3.1} reduced={reduced}/>
        <Shoal x={6.57} z={4.54} phase={1.62} scale={1.13} reduced={reduced}/>
        <Gull x={-3.54} z={-2.74} phase={3.21} reduced={reduced}/>
        <Gull x={2.89} z={-1.42} phase={.46} reduced={reduced}/>
      </>}
      {game.reefs.A === 'done' && <Shoal x={markers.A[0]} z={markers.A[2]} phase={3} reduced={reduced}/>}
      {game.reefs.B === 'done' && <Shoal x={markers.B[0]} z={markers.B[2]} phase={1.28} reduced={reduced}/>}
    </group>
  </>
}
