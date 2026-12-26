// A small model kit. Every prop on the wall is put together from these pieces, then
// melted into one mesh so it costs a single draw.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { rgb } from './inks'
import glyphs from './glyphs.json'

const V = (a) => new THREE.Vector3(...a)
let counter = 1

export function outline(flat) {
  const pts = []
  for (let i = 0; i < flat.length; i += 2) pts.push(new THREE.Vector2(flat[i], flat[i + 1]))
  return pts
}
export function toShapes(list) {
  return list.map(({ o, h }) => {
    const s = new THREE.Shape(outline(o))
    s.holes = h.map((c) => new THREE.Path(outline(c)))
    return s
  })
}

export class Kit {
  constructor() {
    this.parts = []
    this.m = new THREE.Matrix4()
    this.stack = []
  }
  // everything added inside `fn` is moved together
  at(pos = [0, 0, 0], rot = [0, 0, 0], fn, scale = 1) {
    this.stack.push(this.m.clone())
    const s = Array.isArray(scale) ? V(scale) : new THREE.Vector3(scale, scale, scale)
    this.m.multiply(new THREE.Matrix4().compose(V(pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), s))
    fn(this)
    this.m = this.stack.pop()
    return this
  }
  // `join` keeps the part number of the previous piece, so no line is drawn between them
  add(geo, ink, pos = [0, 0, 0], rot = [0, 0, 0], join = false) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone()
    const m = this.m.clone().multiply(new THREE.Matrix4().compose(V(pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1)))
    g.applyMatrix4(m)
    if (!join) counter++
    this.parts.push({ g, c: rgb(ink), id: 0.12 + 0.86 * ((counter * 0.6180339) % 1) })
    return this
  }
  box(size, ink, pos, rot, r = 0.08) {
    const k = Math.min(r, Math.min(...size) / 2 - 0.001)
    return this.add(k > 0.012 ? new RoundedBoxGeometry(...size, 3, k) : new THREE.BoxGeometry(...size), ink, pos, rot)
  }
  cyl(r, h, ink, pos, rot, seg = 40, r2 = r) {
    return this.add(new THREE.CylinderGeometry(r2, r, h, seg), ink, pos, rot)
  }
  // a disc facing the viewer
  disc(r, h, ink, pos = [0, 0, 0], seg = 48, r2 = r) {
    return this.cyl(r, h, ink, pos, [Math.PI / 2, 0, 0], seg, r2)
  }
  ball(r, ink, pos, scale = [1, 1, 1], half = false) {
    const g = new THREE.SphereGeometry(r, 36, half ? 16 : 24, 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI)
    g.scale(...scale)
    if (scale[0] !== scale[1] || scale[1] !== scale[2]) g.computeVertexNormals()
    return this.add(g, ink, pos)
  }
  ring(r, t, ink, pos, rot, seg = 48) {
    return this.add(new THREE.TorusGeometry(r, t, 12, seg), ink, pos, rot)
  }
  turn(points, ink, pos, rot, seg = 48) {
    return this.add(new THREE.LatheGeometry(points.map((p) => new THREE.Vector2(...p)), seg), ink, pos, rot)
  }
  tube(points, r, ink, seg = 60, closed = false) {
    return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(V), closed), seg, r, 8, closed), ink)
  }
  // a straight bar between two points
  bar(a, b, t, ink, join = false) {
    const A = V(a), B = V(b), d = B.clone().sub(A)
    const g = new THREE.BoxGeometry(t, d.length(), t)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))
    const c = A.add(B).multiplyScalar(0.5)
    return this.add(g, ink, [c.x, c.y, c.z], undefined, join)
  }
  // push a flat outline out into a solid
  cut(shape, depth, ink, pos, rot, bevel = 0.05) {
    const s = Array.isArray(shape) ? new THREE.Shape(shape.map((p) => new THREE.Vector2(...p))) : shape
    const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 })
    g.translate(0, 0, -depth / 2 + bevel)
    return this.add(g, ink, pos, rot)
  }
  // raised lettering, centred on pos
  text(str, h, ink, pos = [0, 0, 0], rot = [0, 0, 0], { gap = 0.09, deep = 0.03, squash = 1, quiet = false } = {}) {
    let x = 0
    const run = []
    for (const ch of str) {
      if (ch === ' ') { x += 0.34; continue }
      const g = glyphs[ch]
      run.push([g, x])
      x += g.w + gap
    }
    x -= gap
    // quiet lettering shares its part number with what it sits on, so small print stays free of outlines
    return this.at(pos, rot, () => {
      if (!quiet) counter++
      for (const [g, gx] of run) {
        const e = new THREE.ExtrudeGeometry(toShapes(g.s), { depth: deep / h, bevelEnabled: false })
        e.translate(gx - x / 2, -0.5, 0)
        e.scale(h * squash, h, h)
        this.add(e, ink, undefined, undefined, true)
      }
    })
  }
  done() {
    let n = 0
    for (const { g } of this.parts) n += g.attributes.position.count
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), part = new Float32Array(n)
    let o = 0
    for (const { g, c, id } of this.parts) {
      const k = g.attributes.position.count
      pos.set(g.attributes.position.array, o * 3)
      nor.set(g.attributes.normal.array, o * 3)
      for (let i = 0; i < k; i++) { col.set(c, (o + i) * 3); part[o + i] = id }
      o += k
      g.dispose()
    }
    const out = new THREE.BufferGeometry()
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
    out.setAttribute('color', new THREE.BufferAttribute(col, 3))
    out.setAttribute('part', new THREE.BufferAttribute(part, 1))
    out.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2))
    this.parts = []
    return out
  }
}

export const build = (fn) => { const k = new Kit(); fn(k); return k.done() }

// a flat picture plane that works with the print material
export function plane(w, h, bend = 0, seg = 1) {
  const g = new THREE.PlaneGeometry(w, h, 1, seg).toNonIndexed()
  const n = g.attributes.position.count
  if (bend) {
    const p = g.attributes.position
    for (let i = 0; i < n; i++) { const v = (p.getY(i) + h / 2) / h; p.setZ(i, bend * v * v) }
    g.computeVertexNormals()
  }
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3))
  g.setAttribute('part', new THREE.BufferAttribute(new Float32Array(n).fill(0.07), 1))
  return g
}
