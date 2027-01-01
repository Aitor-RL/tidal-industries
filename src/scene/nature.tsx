import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

type XYZ = [number, number, number]
const tau = Math.PI * 2
const vertical: XYZ = [0, 0, 0]

// Keep each stationary landscape, including its little stones and leaves, in one draw.
export class Model {
  private vertices: number[] = []
  private colors: number[] = []
  private seed = 891
  random() {
    this.seed = (this.seed * 16807) % 2147483647
    return this.seed / 2147483647
  }
  private add(source: THREE.BufferGeometry, color: string, position: XYZ, rotation: XYZ) {
    const tint = new THREE.Color(color)
    source.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation)))
    source.translate(...position)
    const points = source.getAttribute('position')
    const order = source.index
    for (let i = 0; i < (order?.count ?? points.count); i++) {
      const j = order ? order.getX(i) : i
      this.vertices.push(points.getX(j), points.getY(j), points.getZ(j))
      this.colors.push(tint.r, tint.g, tint.b)
    }
    source.dispose()
  }
  box(color: string, at: XYZ, size: XYZ, angle: XYZ = vertical) {
    this.add(new THREE.BoxGeometry(...size), color, at, angle)
  }
  round(color: string, at: XYZ, top: number, bottom: number, h: number, angle: XYZ = vertical, n = 10) {
    this.add(new THREE.CylinderGeometry(top, bottom, h, n), color, at, angle)
  }
  facet(color: string, at: XYZ, radii: XYZ, angle: XYZ = vertical) {
    this.add(new THREE.DodecahedronGeometry(1).scale(...radii), color, at, angle)
  }
  face(color: string, a: XYZ, b: XYZ, c: XYZ) {
    const tint = new THREE.Color(color)
    this.vertices.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) this.colors.push(tint.r, tint.g, tint.b)
  }
  finish() {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.vertices, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    geometry.computeVertexNormals()
    return geometry
  }
}

export function Scenery({ draw, shadow = true }: {draw: (m: Model) => void; shadow?: boolean}) {
  const geometry = useMemo(() => {
    const model = new Model()
    draw(model)
    return model.finish()
  }, [draw])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} castShadow={shadow} receiveShadow={shadow}>
    <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
  </mesh>
}

function stone(m: Model, x: number, z: number, size: number, y = 0) {
  const height = (.57 + m.random() * .62) * size
  const orientation: XYZ = [m.random() * .6, m.random() * tau, m.random() * .74]
  const palette = ['#657c8a', '#8e9ba2', '#96a6a6', '#687785', '#b2bdba']
  m.facet('#33607a', [x, y - .12 * size, z], [size, height * .71, size * .82], orientation)
  m.facet(palette[Math.floor(m.random() * palette.length)], [x, y + height * .25, z],
    [size * .93, height * .76, size * .79], orientation)
}

export function seaweed(m: Model, x: number, y: number, z: number, scale: number) {
  const colors = ['#26a78d', '#88d565', '#badc56', '#27b464', '#50c66a']
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4
    const d = scale * (.12 + .25 * m.random())
    m.facet(colors[i % 5], [x + d * Math.cos(a), y + scale * .2, z - d * Math.sin(a)],
      [.115 * scale, (.3 + .24 * m.random()) * scale, .082 * scale],
      [0, a, -d / scale * 2.4])
  }
}

export function palm(m: Model, x: number, y: number, z: number, scale: number, lean: number) {
  // Folded, pointed fronds with a ridge, bending down from the crown.
  for (let i = 0; i < 7; i++) {
    const cx = x + lean * scale * i * (i + 1) / 42
    m.round(i % 2 ? '#915e46' : '#bf814d',
      [cx, y + scale * (.09 + .165 * i), z],
      (.09 - i * .006) * scale, (.115 - i * .007) * scale,
      .195 * scale, [0, 0, -lean * i / 3.5], 7)
  }
  const top = y + 1.15 * scale
  const center = x + lean * scale
  const greens = ['#189469', '#55bd47', '#94d947', '#26a556']
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4
    const length = (.63 + .43 * m.random()) * scale
    const height = (.19 + .27 * m.random()) * scale
    const point = (r: number, h: number, side = 0): XYZ => [
      center + Math.cos(a) * length * r + Math.sin(a) * side * scale,
      top + h, z + Math.sin(a) * length * r - Math.cos(a) * side * scale,
    ]
    const root = point(0, 0)
    const ridge = point(.44, height)
    const tip = point(1, height - length * (.4 + .4 * m.random()))
    for (const sign of [-1, 1]) {
      const edge = point(.44, height - scale * .09, sign * .14)
      const leaf = greens[(i + (sign > 0 ? 1 : 0)) % 4]
      m.face(leaf, root, edge, ridge)
      m.face(leaf, ridge, edge, tip)
    }
  }
  for (const side of [-.11, .11]) {
    m.facet('#865134', [center + side * scale, top - .08 * scale, z + .08 * scale],
      [.09 * scale, .12 * scale, .09 * scale])
  }
}

export function headland(m: Model) {
  // Local x is screen-right, positive z points towards the viewer.
  m.facet('#edbd72', [0, -.26, 0], [1.71, .63, 1.25])
  m.facet('#ffe4a0', [.08, -.12, .02], [1.52, .57, 1.15])
  for (const [x, z, s] of [[-1.42, .24, .38], [-.98, .58, .36], [-.86, .86, .18],
    [1.18, -.4, .58], [1.46, .06, .34], [1.82, .25, .17], [.98, .53, .43],
    [.68, .84, .19], [.2, 1.06, .13], [-1.76, .71, .13]]) stone(m, x, z, s)
  palm(m, -.62, .32, -.1, .83, -.38)
  seaweed(m, -.74, .31, .29, .46)
  seaweed(m, .84, .31, .04, .68)
  seaweed(m, .61, .31, .59, .29)
  // The beacon remains in silhouette until the player powers it.
  const ink = '#264363'
  const red = '#ec5136'
  const salt = '#fff4da'
  m.round('#7a858d', [.13, .455, 0], .424, .495, .2)
  m.round(salt, [.13, .707, 0], .32, .36, .34)
  m.round(red, [.13, 1.008, 0], .28, .32, .28)
  m.round(salt, [.13, 1.302, 0], .24, .28, .32)
  m.round(ink, [.13, 1.46, 0], .39, .313, .105)
  m.round('#385776', [.13, 1.66, 0], .214, .216, .312)
  m.round(red, [.13, 1.897, 0], .067, .313, .19)
  m.round(ink, [.13, 2.02, 0], .047, .047, .08)
  m.box(ink, [.13, .695, .35], [.145, .28, .029])
  m.box(ink, [.13, 1.294, .263], [.083, .137, .02])
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8
    m.round(ink, [.13 + Math.cos(a) * .224, 1.66, Math.sin(a) * .224], .016, .016, .312)
  }
}

export function reefs(m: Model) {
  for (const [x, z, w, side] of [[-8.37, 6.96, 1.6, -1], [9.7, 5.86, 1.77, 1],
    [8.98, -6.17, 1.48, 1], [-9.33, -5.52, 1.2, -1], [-4.18, -9.34, .78, -1],
    [5.67, 10.96, .72, 1], [-12.83, .4, 1.6, -1], [12.87, .3, 1.53, 1]]) {
    m.facet('#d6b270', [x, -.42 * w, z], [w * 1.35, w * .55, w * .85])
    m.facet('#ffe3a2', [x + side * .11, -.313 * w, z], [w * 1.142, w * .51, w * .78])
    stone(m, x + side * w * .35, z - .12, w * .68)
    stone(m, x - side * w * .3, z + .04, w * .4)
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4
      const d = (.65 + .95 * m.random()) * w
      stone(m, x + d * Math.sin(a), z + d * .72 * Math.cos(a), w * (.065 + .18 * m.random()))
    }
    if (w > 1) {
      seaweed(m, x - side * w * .044, w * .17, z + w * .44, w * .5)
      seaweed(m, x - side * w * .73, w * .076, z, w * .36)
    }
    if (w > 1.5) palm(m, x, w * .174, z - .28 * w, w * .81, -side * .34)
  }
}
