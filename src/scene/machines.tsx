import {
  BufferGeometry, Color, CylinderGeometry, Euler, Float32BufferAttribute,
  Matrix4, Quaternion, TorusGeometry, Vector3,
} from 'three'

type Point = [number, number, number]
const up = new Vector3(0, 1, 0)
const quarter = Math.PI / 2
const iron = '#28405a', rubber = '#142c40', slate = '#58758a', steel = '#b5cbd1'
const cream = '#fff5db', gold = '#ffae12', lemon = '#ffce30', ochre = '#d86b10'
const teal = '#168884', mint = '#34c8ba', orange = '#fa5525', glass = '#11516b'

// Bake flat faces, facet colours and local pivots into one buffer per moving part.
// No scene nodes or draw calls per bolt, rail or window.
export class Kit {
  private xyz: number[] = []
  private rgb: number[] = []
  private space = new Matrix4()

  at(origin: Point, rotation: Point, draw: () => void) {
    const previous = this.space
    const frame = new Matrix4().makeRotationFromEuler(new Euler(...rotation))
    this.space = previous.clone().multiply(frame.setPosition(...origin))
    draw()
    this.space = previous
  }

  private faces(vertices: number[], paint: string, local?: Matrix4) {
    const transform = local ? this.space.clone().multiply(local) : this.space
    const point = new Vector3()
    const color = new Color(paint)
    for (let i = 0; i < vertices.length; i += 3) {
      point.fromArray(vertices, i).applyMatrix4(transform)
      this.xyz.push(point.x, point.y, point.z)
      this.rgb.push(color.r, color.g, color.b)
    }
  }

  // Octagonal footprint, plus an optional narrow bevel around the top surface.
  box(p: Point, size: Point, paint: string, corner = 0, bevel = 0) {
    const [x,y,z] = p
    const [w,h,d] = size.map(n => n / 2)
    const cut = Math.min(corner, w * .97, d * .97)
    const rim = Math.min(bevel, w * .4, d * .4, h)
    function ring(offset: number, level: number) {
      const a = w-offset, b = d-offset, c = Math.max(0, cut-offset*.55)
      const pts = cut ? [
        [-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c],
      ] : [[-a,-b],[a,-b],[a,b],[-a,b]]
      return pts.map(([u,v])=>[x+u,y+level,z+v])
    }
    const bottom = ring(0,-h), edge = ring(0,h-rim), top = rim ? ring(rim,h) : edge
    const tris: number[] = []
    for (let i=0; i<bottom.length; i++) {
      const j = (i+1) % bottom.length
      tris.push(...bottom[i],...edge[i],...edge[j], ...bottom[i],...edge[j],...bottom[j])
      if (rim) tris.push(...edge[i],...top[i],...top[j], ...edge[i],...top[j],...edge[j])
      if (i && j) tris.push(...bottom[0],...bottom[i],...bottom[j], ...top[0],...top[j],...top[i])
    }
    this.faces(tris, paint)
  }

  private primitive(g: BufferGeometry, color: string, transform: Matrix4) {
    const position = g.getAttribute('position')
    const vertices: number[] = []
    for (let i=0; i<(g.index?.count ?? position.count); i++) {
      const j = g.index ? g.index.getX(i) : i
      vertices.push(position.getX(j), position.getY(j), position.getZ(j))
    }
    this.faces(vertices, color, transform)
    g.dispose()
  }

  rod(a: Point, b: Point, r: number, color: string, n=8, end=r) {
    const A = new Vector3(...a), B = new Vector3(...b)
    const axis = B.clone().sub(A)
    const g = new CylinderGeometry(end,r,axis.length(),n)
    const q = new Quaternion().setFromUnitVectors(up,axis.normalize())
    const transform = new Matrix4().makeRotationFromQuaternion(q).setPosition(A.lerp(B,.5))
    this.primitive(g,color,transform)
  }

  hoop(p: Point, r: number, pipe: number, paint: string, rotation: Point=[0,0,0], arc = 2*Math.PI) {
    const transform = new Matrix4().makeRotationFromEuler(new Euler(...rotation)).setPosition(...p)
    this.primitive(new TorusGeometry(r,pipe,6,Math.ceil(arc*2.7),arc),paint,transform)
  }

  finish() {
    const g = new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.xyz,3))
    g.setAttribute('color',new Float32BufferAttribute(this.rgb,3))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
}

function balustrade(k: Kit, p: Point, angle: number, length: number, count: number) {
  k.at(p,[0,angle,0],()=>{
    for (let i=0; i<=count; i++) {
      const x = length*i/count
      k.box([x,.055,0],[.105,.11,.105],iron)
      k.rod([x,.1,0],[x,.54,0],.031,cream,6)
    }
    k.rod([0,.27,0],[length,.27,0],.02,iron,5)
    k.rod([-.035,.55,0],[length+.035,.55,0],.04,gold,7)
  })
}

function lifeRing(k: Kit,p: Point, angle: number) {
  k.at(p,[0,angle,0],()=>{
    k.hoop([0,0,0],.216,.066,orange)
    for (let i=0; i<4; i++) k.hoop([0,0,0],.216,.071,cream,[0,0,i*quarter+.55],.45)
  })
}

function fender(k: Kit,p: Point, angle: number) {
  k.at(p,[0,angle,0],()=>{
    k.hoop([0,0,0],.229,.106,rubber)
    k.hoop([0,0,.074],.239,.023,iron)
    k.rod([0,.33,-.16],[0,.205,.117],.034,'#b08657',6)
  })
}

function cleat(k: Kit, x:number, z:number) {
  k.box([x,.632,z],[.32,.064,.24],slate,.04)
  k.rod([x,.635,z],[x,.808,z],.086,rubber)
  k.rod([x,.79,z],[x,.86,z],.11,gold)
}

export function pontoon() {
  const k = new Kit()
  k.box([0,.092,0],[7.54,.56,5.34],iron,.32,.045)
  k.box([0,.082,0],[7.59,.094,5.39],teal,.33)
  k.box([0,.396,0],[7.57,.196,5.37],cream,.33,.019)
  k.box([0,.491,0],[7.66,.102,5.46],slate,.36)
  k.box([0,.553,0],[7.56,.094,5.36],'#dce4d9',.32,.029)
  // Large painted steel deck plates with breaks at pontoon seams.
  for (let i=0; i<4; i++) for (let j=0; j<3; j++) {
    k.box([(i-1.5)*1.76,.601,(j-1)*1.62],[1.735,.015,1.595],
      ['#b2c8ca','#bcd1d0','#bbccc6'][(j+2*i)%3],.056)
  }
  for (const sign of [-1,1]) {
    for (const x of [-3.43,3.43]) cleat(k,x,2.32*sign)
    for (const x of [-3.38,-1.82,1.82,3.38]) {
      k.box([x,.21,2.664*sign],[.29,.63,.144],iron,.034)
      k.box([x,.431,2.667*sign],[.31,.14,.161],gold,.034)
    }
    for (const z of [-2.26,0,2.26]) {
      k.box([3.767*sign,.211,z],[.135,.65,.3],iron,.03)
      k.box([3.776*sign,.431,z],[.146,.14,.31],gold,.035)
    }
  }
  for (const x of [-2.73,-1.29,1.27,2.76]) fender(k,[x,.28,2.764],0)
  for (const z of [-1.76,-.62,1.7]) fender(k,[3.845,.28,z],quarter)
  balustrade(k,[-3.39,.61,2.43],0,1.95,3)
  balustrade(k,[1.34,.61,2.45],0,1.89,3)
  balustrade(k,[3.48,.61,2.025],quarter,.91,1)
  balustrade(k,[3.48,.61,-.12],quarter,1.95,3)
  balustrade(k,[-3.4,.61,-2.36],0,3.93,6)
  lifeRing(k,[-2.13,.895,2.502],0)
  lifeRing(k,[3.56,.879,-.968],quarter)
  // Ladder over starboard, protective loops over the deck edge.
  for (const z of [.302,.871]) {
    k.rod([3.89,-.128,z],[3.89,.76,z],.038,lemon)
    k.hoop([3.735,.76,z],.155,.036,lemon,[0,0,0],Math.PI)
    k.rod([3.58,.61,z],[3.58,.76,z],.036,lemon)
  }
  for (const y of [.123,.351,.579]) k.rod([3.89,y,.302],[3.89,y,.871],.037,lemon)
  // Striped landing and steel non-slip grating.
  k.box([0,.625,2.17],[1.74,.043,.94],iron,.04)
  for (let i=-3;i<=3;i++) k.box([0,.651,2.17+.111*i],[1.4,.016,.076],slate)
  for (const x of [-.78,.78]) {
    k.box([x,.653,2.17],[.13,.018,.92],gold)
    for (let j=-1;j<=1;j++) k.at([x,.663,2.17+.28*j],[0,.48,0],()=>{
      k.box([0,0,0],[.153,.014,.091],iron)
    })
  }
  return k.finish()
}

function windowPane(k: Kit,p: Point,yaw: number,w: number,h: number) {
  k.at(p,[0,yaw,0],()=>{
    k.box([0,0,0],[w,h,.09],iron,.022)
    k.box([0,0,.051],[w-.077,h-.073,.03],glass)
    k.box([0,-h*.19,.07],[w-.08,h*.27,.013],'#207f96')
    k.box([0,h*.32,.07],[w-.093,.032,.014],'#64c1d1')
    k.rod([-w*.3,-h*.26,.08],[0,h*.248,.08],.019,'#55a9bb',5)
  })
}

export function workshop() {
  const k = new Kit()
  k.at([-.11,.609,-1.15],[0,0,0],()=>{
    k.box([0,.038,0],[2.98,.078,2.27],slate,.19)
    k.box([0,.206,0],[2.79,.356,2.117],iron,.12,.038)
    k.box([0,1.055,0],[2.666,1.59,2],cream,.108,.06)
    k.box([0,.459,0],[2.7,.14,2.038],teal,.123)
    k.box([0,1.762,0],[2.81,.108,2.14],iron,.146)
    k.box([0,1.898,0],[2.97,.227,2.248],teal,.154,.059)
    for (let i=-4;i<=4;i++) k.box([i*.304,2.027,0],[.067,.046,2.05],mint,.015)
    for (const x of [-.85,-.22,.41]) windowPane(k,[x,1.261,1],0,.585,.671)
    for (const z of [-.5,.1,.699]) windowPane(k,[1.33,1.25,z],quarter,.552,.649)
    k.box([1,.961,1.011],[.494,1.323,.088],teal)
    windowPane(k,[1,1.28,1.057],0,.371,.47)
    k.box([.9,.881,1.089],[.118,.046,.069],lemon)
    k.box([-.235,.88,1.04],[1.922,.069,.112],slate)
    for (let i=0;i<3;i++) k.box([-.69+i*.09,.687,1.009],[.044,.18,.022],iron)
    k.box([-.144,.675,1.012],[.52,.118,.053],orange)
    // Exhaust trunk with alternating high-visibility bands.
    const x=-.895,z=-.391
    k.box([x,2.095,z],[.74,.159,.701],iron,.082)
    k.rod([x,2.14,z],[x,2.48,z],.275,slate,10,.207)
    for (let i=0;i<3;i++) k.rod([x,2.48+.241*i,z],[x,2.722+.241*i,z],.191,i%2?cream:orange,10)
    k.rod([x,3.19,z],[x,3.29,z],.232,iron,10)
    k.rod([x,3.28,z],[x,3.305,z],.17,rubber,10)
    // Rooftop ventilation, amber rotating beacon and a radio pole.
    k.box([.187,2.127,.329],[.791,.247,.676],cream,.041,.045)
    for (let i=-2;i<=2;i++) k.box([.187+.119*i,2.255,.334],[.07,.022,.484],iron)
    k.rod([1.156,2.027,.822],[1.156,2.154,.822],.13,iron)
    k.rod([1.156,2.15,.822],[1.156,2.335,.822],.092,orange,8,.07)
    k.rod([-.428,2.02,-.809],[-.428,3.17,-.809],.03,iron)
    k.rod([-.57,2.829,-.809],[-.282,2.829,-.809],.023,cream,5)
  })
  return k.finish()
}

export const hookX = -4.92, hookZ = 2.57
export function crane() {
  const k = new Kit()
  const dx=hookX+2.17, dz=hookZ-1.023
  const span = Math.hypot(dx,dz)
  k.at([-2.17,0,1.023],[0,-Math.atan2(dz,dx),0],()=>{
    k.box([0,.659,0],[1.62,.105,1.573],slate,.179)
    k.rod([0,.693,0],[0,.9,0],.739,iron,12)
    k.rod([0,.875,0],[0,1.01,0],.697,gold,12)
    k.rod([0,1,0],[0,1.12,0],.593,iron,12)
    k.box([-.157,1.389,0],[1.315,.608,1.161],gold,.071,.036)
    k.box([-.713,1.536,0],[.474,.726,1.074],ochre,.066,.047)
    k.box([-.747,1.8,0],[.494,.178,1.119],gold,.06,.025)
    k.box([-.132,1.88,-.409],[.907,.749,.601],gold,.074,.04)
    windowPane(k,[-.14,1.924,-.716],Math.PI,.711,.516)
    windowPane(k,[.315,1.924,-.411],quarter,.49,.517)
    k.box([-.11,2.319,-.398],[1.048,.127,.771],lemon,.075,.037)
    for (let i=0;i<4;i++) k.box([-.413+.118*i,1.349,-.593],[.062,.236,.044],iron)
    // Primary boom sleeve, telescopic extension and pulley block.
    const angle=Math.atan2(2.237,span-.254), reach=Math.hypot(2.237,span-.254)
    k.at([.254,1.709,.07],[0,0,angle],()=>{
      k.box([.863,0,0],[1.916,.51,.51],gold,.043,.03)
      k.box([.895,.237,0],[1.879,.075,.544],lemon,.026)
      k.box([1.8,0,0],[.19,.584,.589],ochre,.035)
      k.box([1.92,0,0],[.12,.541,.55],iron)
      k.box([(reach+1.89)/2,0,0],[reach-1.89,.343,.337],lemon,.024)
      for (let i=0;i<3;i++) k.box([reach-.911+.21*i,0,0],[.102,.354,.356],iron)
      k.box([reach-.062,0,0],[.465,.478,.472],gold,.055,.034)
      for (const x of [0,reach]) {
        k.rod([x,0,-.339],[x,0,.33],.195,iron,12)
        k.rod([x,0,-.37],[x,0,.354],.107,steel,8)
      }
    })
    k.rod([.431,1.209,-.181],[1.107,1.879,-.181],.099,ochre)
    k.rod([1.099,1.87,-.181],[1.609,2.46,-.181],.061,steel)
    k.rod([-.5,1.879,.289],[.29,2.764,.257],.073,gold)
    k.rod([.29,2.764,.257],[span,4.049,.229],.024,iron,5)
    k.rod([.29,2.764,.257],[.311,1.85,.257],.062,iron,6)
  })
  return k.finish()
}

export function dipNet() {
  const k = new Kit()
  k.rod([0,0,0],[0,-.241,0],.125,gold,8,.085)
  k.rod([0,-.06,0],[0,-.138,0],.118,iron)
  k.hoop([0,-.35,0],.111,.044,iron,[0,-.54,1.37],Math.PI*1.72)
  for(let i=0; i<12; i++) {
    const a=i*Math.PI/6, b=a+Math.PI/6
    const point:Point=[.543*Math.cos(a),-.92,.543*Math.sin(a)]
    if(i%3===0) k.rod([0,-.439,0],point,.019,iron,5)
    for(const angle of [b,b-Math.PI/3]) {
      k.rod(point,[.245*Math.cos(angle),-1.393,.245*Math.sin(angle)],.016,iron,5)
    }
  }
  k.hoop([0,-.926,0],.541,.047,gold,[quarter,0,0])
  k.hoop([0,-1.369,0],.261,.037,teal,[quarter,0,0])
  k.rod([0,-1.421,0],[0,-1.349,0],.232,iron,10,.27)
  return k.finish()
}

export function recyclingLine() {
  const k = new Kit()
  // Press throat and short conveyor, local origin under hopper.
  k.box([0,.045,.346],[1.576,.09,1.966],slate,.112)
  k.box([0,.255,.075],[1.486,.409,1.312],iron,.091,.058)
  k.box([0,.344,.796],[1.085,.211,1.089],rubber)
  for (let i=0;i<5;i++) k.rod([-.502,.468,.62+.15*i],[.502,.468,.62+.15*i],.068,steel)
  for (const sign of [-1,1]) {
    k.box([sign*.534,.395,.797],[.096,.266,1.106],gold,.025)
    k.box([sign*.621,.836,-.03],[.201,.852,1.068],teal,.056)
    k.box([sign*.631,.796,.477],[.156,.625,.166],lemon,.026)
    k.box([sign*.732,.825,-.014],[.074,.503,.624],iron)
    for (let j=-1;j<=1;j++) k.box([sign*.783,.825+.117*j,-.014],[.038,.052,.428],slate)
  }
  k.box([0,.914,-.434],[1.169,.948,.283],rubber)
  k.box([0,1.268,0],[1.574,.242,1.309],teal,.073,.043)
  k.rod([0,1.379,0],[0,1.79,0],.452,orange,8,.761)
  k.rod([0,1.745,0],[0,1.874,0],.796,lemon)
  k.rod([0,1.869,0],[0,1.883,0],.668,iron)
  k.rod([0,1.881,0],[0,1.889,0],.51,rubber)
  k.box([0,1.259,.663],[.714,.128,.045],iron)
  for (let i=-1;i<=1;i++) k.box([.202*i,1.259,.693],[.144,.063,.029],mint)
  return k.finish()
}

export function pressHead() {
  const k = new Kit()
  k.rod([0,.045,.162],[0,.476,.162],.147,steel)
  k.box([0,0,.209],[.99,.16,.675],slate,.051,.023)
  k.box([0,0,.534],[.985,.132,.036],gold)
  for (let i=-2; i<=2; i++) k.at([i*.181,0,.558],[0,0,-.52],()=>{
    k.box([0,0,0],[.083,.129,.015],iron)
  })
  return k.finish()
}

export function cylinderUpgrade() {
  const k = new Kit()
  for (const z of [-.271,.21]) {
    k.rod([.849,.278,z],[.849,1.302,z],.172,cream)
    for (const y of [.398,1.119]) k.rod([.849,y,z],[.849,y+.105,z],.195,orange)
    k.rod([.849,1.302,z],[.849,1.418,z],.087,iron)
    k.rod([.849,1.418,z],[.593,1.418,z],.056,iron)
  }
  return k.finish()
}

export function cargo() {
  const k = new Kit()
  k.at([-.429,.61,.859],[0,.106,0],()=>{
    const wood = '#c88340', batten = '#ffcb7a'
    k.box([0,.022,0],[.918,.044,.894],slate,.038)
    k.box([0,.352,0],[.787,.634,.761],wood,.037)
    for (const x of [-.334,.334]) {
      k.box([x,.379,0],[.104,.654,.801],batten)
      k.box([0,.377,x],[.801,.654,.083],batten)
    }
    for (const y of [.11,.62]) k.box([0,y,0],[.834,.098,.826],batten)
    k.at([0,.37,.407],[0,0,.776],()=>k.box([0,0,0],[.781,.101,.034],batten))
    k.box([0,.7,0],[.136,.045,.788],wood)
  })
  for (const [x,z,r] of [[.339,.652,.271],[.523,1.219,.228],[-2.295,-.528,.27]]) {
    k.rod([x,.615,z],[x,1.305,z],r,orange,10)
    k.rod([x,.828,z],[x,1.092,z],r+.004,cream,10)
    for (const y of [.62,.81,1.076,1.273]) k.rod([x,y,z],[x,y+.034,z],r+.019,iron,10)
    k.rod([x,1.304,z],[x,1.311,z],r-.028,orange,10)
    k.rod([x+.081,1.307,z],[x+.081,1.347,z],.047,iron)
  }
  return k.finish()
}

export function gangway() {
  const k = new Kit()
  k.box([1.75,.287,-3.645],[1.107,.387,2.025],iron,.091)
  k.box([1.75,.493,-3.649],[1.137,.132,2.05],teal,.071)
  for (let i=0;i<10;i++) k.box([1.75,.572,-2.778-i*.194],[1.068,.051,.18],steel)
  for (const x of [1.223,2.277]) balustrade(k,[x,.581,-2.75],quarter,1.82,3)
  return k.finish()
}

export function dock() {
  const k = new Kit()
  for(const x of [-.981,.981]){
    k.box([x,.443,2.964],[.253,.371,.982],iron,.066)
    k.box([x,.61,2.964],[.27,.116,.993],lemon,.062)
    k.rod([x,.645,3.271],[x,.902,3.271],.099,teal)
    k.rod([x,.902,3.271],[x,1.012,3.271],.074,mint)
  }
  return k.finish()
}

export function sonar() {
  const k = new Kit()
  k.rod([0,0,0],[0,.208,0],.224,iron)
  k.rod([0,.181,0],[0,.569,0],.059,gold)
  k.at([0,.596,0],[.956,0,0],()=>{
    k.rod([0,-.074,0],[0,.11,0],.131,teal,12,.459)
    k.rod([0,.108,0],[0,.135,0],.46,cream,12)
    k.rod([0,.12,0],[0,.484,0],.024,iron)
    k.rod([0,.466,0],[0,.559,0],.058,orange)
  })
  return k.finish()
}

export function turbine() {
  const k = new Kit()
  k.rod([0,.048,0],[0,.141,0],.493,teal)
  k.rod([0,1.437,0],[0,1.521,0],.413,teal)
  k.rod([0,0,0],[0,1.633,0],.092,iron)
  for(let i=0;i<3;i++) k.at([0,0,0],[0,i*Math.PI*2/3,0],()=>{
    for (const y of [.12,1.446]) k.rod([0,y,0],[.653,y,0],.051,teal)
    k.rod([.66,.083,0],[.66,1.506,0],.094,cream,7)
    k.box([.595,.78,.111],[.119,1.409,.346],cream,.058)
    k.box([.595,1.27,.107],[.131,.162,.371],orange,.058)
  })
  return k.finish()
}
