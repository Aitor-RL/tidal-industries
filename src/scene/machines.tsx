import {
  BufferGeometry, Color, CylinderGeometry, Euler, Float32BufferAttribute,
  Matrix4, Quaternion, TorusGeometry, Vector3,
} from 'three'

type Point = [number, number, number]
const up = new Vector3(0, 1, 0)
const quarter = Math.PI / 2
const iron = '#28405a', rubber = '#142c40', slate = '#58758a', steel = '#b5cbd1'
const light='#6affee', ceramic='#f4f4e3'
const cream = '#fff5db', gold = '#ffae12', lemon = '#ffce30', ochre = '#d86b10'
const teal = '#168884', mint = '#34c8ba', orange = '#fa5525', glass = '#11516b'

// Bake flat faces, facet colours and local pivots into one buffer per moving part.
// No scene nodes or draw calls per bolt, rail or window.
class Kit {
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

function windowPane(k: Kit,p: Point,yaw: number,w: number,h: number) {
  k.at(p,[0,yaw,0],()=>{
    k.box([0,0,0],[w,h,.09],iron,.022)
    k.box([0,0,.051],[w-.077,h-.073,.03],glass)
    k.box([0,-h*.19,.07],[w-.08,h*.27,.013],'#207f96')
    k.box([0,h*.32,.07],[w-.093,.032,.014],'#64c1d1')
    k.rod([-w*.3,-h*.26,.08],[0,h*.248,.08],.019,'#55a9bb',5)
  })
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


// All slot addresses remain stable as new rows are added to the raft.
export const pitch = 2.25
export function cellPosition(index: number, count: number) {
  return (index-(count-1)*.5)*pitch
}

function rail(k: Kit, x: number, length: number, ring: boolean) {
  k.at([x,.624,-.102],[0,0,0],()=>{
    for (const sign of [-1,1]) {
      const px=length*.5*sign
      k.box([px,.079,0],[.102,.154,.128],iron)
      k.rod([px,.151,0],[px,.457,0],.033,cream,6)
    }
    const half=length*.5+.024
    k.rod([-half,.461,0],[half,.461,0],.043,gold,6)
    k.rod([-half,.203,0],[0,.132,0],.022,rubber,5)
    k.rod([0,.132,0],[half,.203,0],.022,rubber,5)
    if (ring) lifeRing(k,[0,.212,.064],0)
  })
}

function flank(k:Kit,count:number,front:boolean,right:boolean) {
  const edge=count*pitch/2
  // Recessed drive lights and replaceable armour panels.
  for(let i=0;i<count;i++){
    const x=cellPosition(i,count)
    k.box([x,.294,.012],[2.127,.369,.126],slate,.056,.046)
    k.box([x,.313,.087],[2.004,.331,.091],ceramic,.037,.023)
    k.box([x,.321,.143],[1.625,.139,.043],iron,.018)
    k.box([x,.324,.172],[1.48,.064,.023],light)
    k.box([x,.548,-.163],[2.093,.138,.335],steel,.061,.019)
    for (const s of [-1,1]) {
      k.box([x+s*.82,.632,-.218],[.253,.034,.208],gold,.034)
      for (let j=-1;j<=1;j++) k.box([x+s*.432+.076*j,.624,-.208],[.042,.016,.143],slate)
    }
  }
  for (let i=1;i<count;i++) {
    const x=i*pitch-edge
    k.box([x,.219,.069],[.282,.531,.199],iron,.061,.025)
    k.box([x,.368,.176],[.141,.196,.035],orange,.014)
  }
  for (const s of [-1,1]) {
    const x=s*(edge-.591)
    rail(k,x,1.022,s<0 && front)
    if (right || front) fender(k,[s*(edge-.314),.267,.237],0)
  }
  if (right) {
    for(const x of [-.274,.274]) {
      k.rod([x,-.115,.268],[x,.701,.268],.038,lemon)
      k.hoop([x,.7,.073],.195,.037,lemon,[0,-quarter,0],Math.PI)
      k.rod([x,.601,-.122],[x,.71,-.122],.037,lemon)
    }
    for (let i=0;i<3;i++) k.rod([-.274,.123+.23*i,.27],[.274,.123+.23*i,.27],.034,steel)
  }
  if (!front && !right) {
    k.box([0,.675,-.154],[.942,.119,.292],iron,.063,.029)
    for (const sign of [-1,1]) k.rod([sign*.316,.721,-.15],[sign*.316,.847,-.15],.082,orange,7)
    for (let i=0;i<3;i++) k.rod([-.273,.754+i*.044,-.15],[.273,.754+i*.044,-.15],.026,'#e3ac56',6)
  }
}

// En las ampliaciones incompletas solo hay casco bajo las casillas compradas.
function partialHull(k:Kit, cols:number,rows:number,slots:number[]) {
  for (const slot of slots) {
    const col=slot%5, row=Math.floor(slot/5)
    const x=cellPosition(col,cols), z=cellPosition(row,rows)
    k.at([x,0,z],[0,0,0],()=>{
      k.box([0,.239,0],[pitch,.664,pitch],iron,.11,.025)
      k.box([0,.543,0],[pitch,.07,pitch],slate,.056)
      const edges=[!slots.includes(slot+5), col===4||!slots.includes(slot+1), row===0, col===0]
      for (let side=0;side<4;side++) {
        if (!edges[side])continue
        k.at([0,0,0],[0,side*quarter,0],()=>{
          const d=pitch/2+.198
          k.box([0,.235,d],[pitch,.647,.43],iron,.065,.037)
          k.box([0,.288,d+.21],[pitch-.21,.296,.127],ceramic,.054,.03)
          k.box([0,.31,d+.282],[pitch-.53,.143,.05],glass,.019)
          k.box([0,.31,d+.314],[pitch-.597,.063,.024],light)
          k.box([0,.589,d],[pitch-.12,.093,.37],steel,.058,.021)
          k.at([0,0,d],[0,0,0],()=>rail(k,0,1.224,side===0&&col===0))
          if(side===0||side===1)fender(k,[.67,.253,d+.302],0)
          if(edges[(side+1)%4]){
            k.box([d,.234,d],[.796,.65,.786],orange,.17,.056)
            k.box([d,.24,d],[.813,.16,.795],rubber,.17)
            k.box([d,.536,d],[.793,.142,.785],cream,.123,.02)
            k.box([d,.64,d],[.58,.117,.584],gold,.131,.034)
            k.rod([d,.694,d],[d,.873,d],.108,slate)
            k.rod([d,.873,d],[d,.928,d],.116,light)
          }
        })
      }
    })
  }
}

export function pontoon(cols:number, rows:number, slots:number[]) {
  const k=new Kit()
  const w=cols*pitch+.8,d=rows*pitch+.8
  if (slots.length<cols*rows) partialHull(k,cols,rows,slots)
  else fullHull(k,cols,rows,w,d)
  mast(k,w,d)
  return k.finish()
}

function fullHull(k:Kit,cols:number,rows:number,w:number,d:number) {
  k.box([0,.078,0],[w-.06,.511,d-.06],rubber,.358,.047)
  k.box([0,.059,0],[w,.111,d],teal,.354)
  k.box([0,.361,0],[w,.308,d],iron,.356,.036)
  k.box([0,.526,0],[w+.03,.104,d+.03],rubber,.318,.028)
  k.box([0,.548,0],[w-.59,.074,d-.59],slate,.13)
  for(const s of [-1,1]) {
    k.at([0,0,s*d/2],[0,s>0?0:Math.PI,0],()=>flank(k,cols,s>0,false))
    k.at([s*w/2,0,0],[0,s*quarter,0],()=>flank(k,rows,false,s>0))
    for(const t of [-1,1]) {
      k.at([w/2*s,0,d/2*t],[0,Math.atan2(s,t),0],()=>{
        // High-visibility corner float and tie-down post.
        k.box([0,.155,-.138],[1.123,.554,.891],ochre,.235,.055)
        k.box([0,.287,-.138],[1.139,.409,.908],orange,.234,.059)
        k.box([0,.189,-.138],[1.156,.098,.934],rubber,.235)
        k.box([0,.526,-.138],[1.088,.183,.876],cream,.192,.044)
        k.box([0,.594,-.118],[.821,.159,.642],gold,.139,.057)
        k.box([0,.675,.093],[.385,.029,.113],iron,.03)
        k.box([0,.693,.093],[.299,.021,.054],light)
        k.rod([0,.654,-.169],[0,.884,-.169],.102,iron)
        k.rod([0,.875,-.169],[0,.945,-.169],.132,steel)
        k.rod([0,.943,-.169],[0,1.01,-.169],.079,light)
      })
    }
  }
}

function mast(k:Kit,w:number,d:number) {
  // Slim radio mast on the aft float, clear of the construction grid.
  k.at([.5-w/2,0,.224-d/2],[0,0,0],()=>{
    k.box([0,.76,0],[.289,.265,.224],iron,.026)
    k.rod([0,.86,0],[0,1.735,0],.057,cream,8,.032)
    k.rod([0,1.728,0],[0,2.035,0],.024,iron)
    k.rod([0,1.986,0],[0,2.112,0],.045,orange)
    k.box([0,1.406,0],[.45,.063,.058],iron)
    k.box([-.18,1.51,0],[.073,.226,.075],lemon)
    k.box([.18,1.51,0],[.073,.226,.075],lemon)
    k.rod([0,1.277,0],[.432,.646,0],.017,slate,5)
    k.rod([-.221,.689,.72],[0,1.254,0],.017,slate,5)
  })
}

export function terminal() {
  const k=new Kit()
  k.box([0,.081,0],[1.274,.175,.589],iron,.085,.033)
  k.box([0,.258,0],[1.152,.26,.498],orange,.073,.036)
  k.box([0,.416,0],[1.14,.155,.512],cream,.065,.028)
  k.box([0,.306,.258],[.631,.202,.067],rubber,.027)
  k.box([0,.254,.306],[.61,.043,.115],slate)
  for (const s of [-1,1]){
    k.box([s*.463,.278,.252],[.109,.162,.055],lemon)
    k.rod([s*.452,.491,0],[s*.452,.552,0],.068,iron)
    k.rod([s*.452,.551,0],[s*.452,.581,0],.053,s>0?mint:orange)
  }
  k.at([0,.52,-.008],[.247,0,0],()=>{
    k.box([0,0,0],[.693,.137,.371],iron,.047,.022)
    k.box([0,.069,0],[.571,.012,.246],glass,.02)
    for (let i=0;i<4;i++) k.box([-.196+.08*i,.08,0],[.043,.012,.12],light)
  })
  return k.finish()
}

export function deckTile() {
  const k=new Kit()
  k.box([0,-.041,0],[2.189,.093,2.189],iron,.137,.03)
  k.box([0,-.008,0],[2.109,.057,2.109],steel,.135,.022)
  k.box([0,.014,0],[2.027,.046,2.027],ceramic,.132,.022)
  for(let i=0;i<4;i++)k.at([0,0,0],[0,i*quarter,0],()=>{
    k.box([.695,.04,.884],[.326,.012,.044],slate)
    k.box([.884,.04,.696],[.043,.012,.326],slate)
    k.at([.86,.04,.86],[0,quarter/2,0],()=>k.box([0,0,0],[.074,.013,.043],slate))
    k.box([0,.041,.957],[.422,.013,.061],steel)
    k.box([0,.048,.962],[.21,.008,.035],slate)
  })
  return k.finish()
}

export function buildMark() {
  const k=new Kit()
  for(let i=0;i<4;i++)k.at([0,0,0],[0,i*quarter,0],()=>{
    k.box([0,0,.928],[1.742,.028,.052],'#ffffff')
    k.at([.889,0,.889],[0,quarter/2,0],()=>k.box([0,0,0],[.119,.028,.052],'#ffffff'))
  })
  return k.finish()
}

export function crane(span:number, speed:number, capacity:number) {
  const k = new Kit()
  k.box([0,.045,0],[1.674,.097,1.673],iron,.187,.041)
  k.rod([0,.069,0],[0,.267,0],.769,slate,12)
  k.rod([0,.257,0],[0,.378,0],.717,gold,12)
  k.rod([0,.359,0],[0,.436,0],.603,rubber,12)
  k.box([-.109,.669,0],[1.363,.481,1.238],gold,.106,.066)
  k.box([-.51,.877,0],[.521,.692,1.164],ochre,.066,.028)
  k.box([-.529,1.147,0],[.542,.21,1.207],lemon,.066,.03)
  k.box([.106,1.099,-.294],[.884,.824,.75],gold,.061,.045)
  windowPane(k,[.117,1.145,-.661],Math.PI,.725,.521)
  windowPane(k,[.534,1.139,-.308],quarter,.575,.521)
  k.box([.105,1.531,-.287],[.971,.153,.834],lemon,.072,.036)
  for(const s of [-1,1]){
    for (let i=0;i<4;i++) k.box([-.027+.108*i,.591,s*.635],[.06,.163,.048],iron)
    k.box([-.596,.672,s*.63],[.262,.079,.047],light)
  }
  k.rod([-.531,1.171,.177],[-.502,2.079,.177],.078,slate)
  k.rod([-.505,2.077,.177],[span,2.372,0],.022,iron,5)
  k.rod([-.508,2.071,.177],[.166,1.184,.177],.046,gold)
  k.at([.209,1.097,.232],[0,0,.736],()=>{
    k.box([.765,0,0],[1.731,.39,.406],gold,.044,.034)
    k.box([.765,.19,0],[1.699,.064,.416],lemon)
    k.box([1.511,0,0],[.153,.45,.456],ochre)
    k.rod([0,0,-.309],[0,0,.304],.188,iron,10)
    k.rod([0,0,-.315],[0,0,.333],.107,steel)
    for(let i=0;i<Math.min(5,Math.floor(speed/2));i++){
      k.box([.396+i*.16,.003,.218],[.085,.244,.034],light)
    }
  })
  k.rod([.399,.574,.433],[.817,1.209,.433],.099,ochre)
  k.rod([.817,1.209,.433],[1.126,1.728,.433],.052,steel)
  const reach=span-1.305
  k.box([1.23+reach*.5,2.177,.095],[reach+.205,.292,.377],gold,.036,.023)
  k.box([1.23+reach*.5,2.328,.095],[reach+.188,.058,.379],lemon)
  k.box([1.28+reach*.5,2.089,.285],[reach-.193,.065,.028],iron)
  for(let i=0;i<3;i++) k.box([span-.684+i*.152,2.185,.095],[.073,.377,.402],iron)
  k.box([span,2.172,.043],[.434,.428,.513],gold,.064,.036)
  k.rod([span,2.177,-.31],[span,2.177,.349],.158,iron,10)
  k.rod([span,2.177,-.327],[span,2.177,.368],.079,steel)
  if (capacity>1) {
    for(let i=0;i<Math.ceil((capacity-1)/3);i++) {
      k.box([-.636,1.328+i*.112,-.267],[.304,.106,.533],i%2===0?iron:teal,.021)
    }
  }
  return k.finish()
}

export function grapple() {
  const k=new Kit()
  k.rod([0,.004,0],[0,-.176,0],.118,gold,8,.159)
  k.rod([0,-.089,0],[0,-.137,0],.154,iron)
  k.rod([0,-.172,0],[0,-.313,0],.069,steel)
  for(let i=0;i<3;i++)k.at([0,-.246,0],[0,i*Math.PI*2/3,0],()=>{
    k.rod([0,0,0],[.273,-.183,0],.055,gold,6)
    k.rod([.273,-.183,0],[.115,-.381,0],.053,iron,6,.019)
  })
  return k.finish()
}

export function salvage(){
  const k=new Kit()
  k.at([0,-.489,0],[.554,.261,.492],()=>{
    k.box([0,0,0],[.482,.291,.296],'#985995',.027)
    k.rod([-.052,-.217,.106],[-.052,.219,.106],.128,mint,7)
    k.box([-.09,.019,-.137],[.427,.145,.143],orange)
    k.box([.181,-.039,.094],[.217,.306,.144],cream)
  })
  return k.finish()
}

export function depot(capacity:number) {
  const k=new Kit()
  k.box([0,.081,0],[1.884,.171,1.744],iron,.122,.042)
  k.box([0,.251,0],[1.746,.207,1.567],slate,.137,.018)
  for(const s of [-1,1]) {
    k.box([s*.743,.689,0],[.205,.93,1.416],teal,.067,.039)
    k.box([s*.817,.689,0],[.118,.676,1.093],glass,.044)
    for(let i=-1;i<=1;i++)k.box([s*.881,.689,i*.311],[.045,.788,.091],mint)
    for (const t of [-1,1]) {
      k.box([s*.766,.704,t*.691],[.134,.927,.176],cream,.047,.021)
      k.box([s*.766,.549,t*.691],[.151,.116,.195],orange)
    }
  }
  k.box([0,.687,0],[1.38,.747,1.382],rubber)
  for(let i=0;i<3;i++) {
    k.box([0,.431+i*.213,.703],[1.274,.186,.098],i===0?steel:slate,.028)
    k.box([0,.43+i*.213,.765],[.346,.058,.045],iron)
    k.box([-.537,.43+i*.213,.764],[.115,.069,.043],light)
  }
  k.box([0,1.103,0],[1.812,.2,1.591],cream,.126,.05)
  k.box([0,1.208,0],[1.556,.082,1.351],teal,.103,.031)
  for(let i=-2;i<=2;i++)k.box([i*.259,1.249,0],[.144,.034,1.077],mint,.022)
  k.box([0,1.117,.79],[.635,.118,.049],gold)
  for(let i=0;i<Math.floor(capacity/2);i++) {
    const x=i%2===0?-.38:.38
    const y=1.41+Math.floor(i/2)*.301
    k.box([x,y,0],[.726,.289,.941],i%2===0?gold:orange,.046,.026)
    k.box([x,y,0],[.153,.305,.971],iron)
  }
  return k.finish()
}
