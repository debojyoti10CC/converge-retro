// The wall plan: sixteen poster cells, and the order the camera visits them.
//
//        col 0       col 1       col 2       col 3
// row 0  hero        idea        code        talk        technical
// row 1  creator     talent      mind        games       fun  (walked right to left)
// row 2  agentic     core        show        crew        workshops, then the timetable
// row 3  ring        flash ----- flash       crew
//
// Before any of that, the visit starts at a television showing the hero poster (id 'tv').
// The set stands in front of the poster with a real hole for a screen, so scrolling
// simply moves the camera through it.
//
// Each room says how the camera sits when it arrives (`from`) and when it leaves (`to`):
//   x, y   how far off the centre of the poster it is aimed, as a share of the view
//   near   1 = the resting distance, smaller = closer
//   yaw, pitch, roll   in radians
import * as THREE from 'three'
import PHOTO from './world/television.json'

export const ROOMS = [
  { id: 'tv', cell: [0, 0], stay: 0.3, tone: 'paper', wall: 'teal', hide: true, from: {}, to: {} },
  { id: 'hero', cell: [0, 0], stay: 0.8, tone: 'ink', wall: 'gold', glide: true, go: 1.45, from: { near: 1.0 }, to: { near: 0.965, yaw: 0.06 } },
  { id: 'about', cell: [0, 0], stay: 0.75, tone: 'ink', wall: 'gold', glide: true, hide: true, go: 0.9, from: { x: -0.18, y: -0.16, near: 0.67, yaw: 0.26, pitch: 0.06 }, to: { x: -0.19, y: -0.165, near: 0.64, yaw: 0.02, pitch: 0.03 } },
  { id: 'idea', cell: [1, 0], tone: 'paper', wall: 'blue', from: { yaw: -0.2, near: 0.98 }, to: { yaw: 0.1, near: 0.94 } },
  { id: 'code', cell: [2, 0], tone: 'ink', wall: 'red', from: { yaw: 0.2, pitch: 0.04 }, to: { yaw: -0.1, near: 0.94 } },
  { id: 'talk', cell: [3, 0], tone: 'ink', wall: 'sky', from: { yaw: -0.16, pitch: -0.1 }, to: { yaw: 0.08, near: 0.95 } },
  { id: 'games', cell: [3, 1], tone: 'ink', wall: 'gold', from: { pitch: 0.16, yaw: -0.1 }, to: { pitch: -0.03, yaw: 0.08, near: 0.96 } },
  { id: 'mind', cell: [2, 1], tone: 'ink', wall: 'paper', from: { yaw: 0.2 }, to: { yaw: -0.12, near: 0.95 } },
  { id: 'talent', cell: [1, 1], tone: 'paper', wall: 'maroon', from: { yaw: -0.14, pitch: 0.14 }, to: { yaw: 0.1, near: 0.95 } },
  { id: 'creator', cell: [0, 1], tone: 'ink', wall: 'red', from: { yaw: 0.22 }, to: { yaw: -0.08, near: 0.95 } },
  { id: 'agentic', cell: [0, 2], tone: 'ink', wall: 'sky', from: { pitch: 0.14, yaw: 0.1 }, to: { yaw: -0.1, near: 0.95 } },
  { id: 'core', cell: [1, 2], tone: 'ink', wall: 'orange', from: { yaw: -0.2 }, to: { yaw: 0.1, near: 0.95 } },
  { id: 'show', cell: [2, 2], stay: 2.2, tone: 'paper', wall: 'blue', from: { yaw: 0.14 }, to: { yaw: 0.02, near: 0.98 } },
  { id: 'crew', cell: [3, 2], span: [1, 2], stay: 2.1, tone: 'ink', wall: 'paper', pan: true, from: { yaw: -0.1, pitch: 0.02, near: 1.05 }, to: { yaw: 0.05, pitch: -0.02, near: 1.05 } },
  { id: 'flash', cell: [1, 3], span: [2, 1], stay: 2.4, tone: 'ink', wall: 'teal', pan: true, from: { yaw: 0.12, roll: 0.01 }, to: { yaw: -0.05, roll: -0.01 } },
  { id: 'ring', cell: [0, 3], stay: 1.9, tone: 'paper', wall: 'red', from: { yaw: 0.16 }, to: { yaw: -0.02, near: 0.985 } },
  { id: 'come', cell: [1.5, 1.5], stay: 0.8, go: 1.6, tone: 'paper', wall: 'paper', far: true, from: { yaw: 0.0 }, to: { yaw: 0.0 } },
]

export const COLS = 4
export const ROWS = 4
const GO = 0.8 // scroll spent flying between two posters
const STAY = 0.95 // scroll spent at a poster

let p = 0
ROOMS.forEach((r, i) => {
  r.i = i
  r.go = i === 0 ? 0 : r.go ?? GO
  r.stay = r.stay ?? STAY
  r.in = p + r.go
  r.out = r.in + r.stay
  p = r.out
})
export const END = p
export const room = Object.fromEntries(ROOMS.map((r) => [r.id, r]))
export const roomAt = (q) => ROOMS.find((r) => q < r.out + (ROOMS[r.i + 1]?.go ?? 0) * 0.5) || ROOMS[ROOMS.length - 1]

// ---- sizes that depend on the window ------------------------------------------------
export const FOV = 28
// the paper map on the contact poster: size, middle, and the margin round the live map
export const paperMap = (L) => L.wide
  ? { w: L.vw * 0.37, h: 8.5 * (L.vh / 12), x: L.vw * 0.16, y: -0.95, edge: 0.42 }
  : { w: L.vw * 0.9, h: L.vh * 0.33, x: 0, y: -L.vh * 0.04, edge: 0.3 }

export function measure(width, height) {
  const aspect = width / height
  const wide = aspect > 1.05
  const vh = wide ? Math.max(12, 17.2 / aspect) : Math.max(19.6, 9.4 / aspect)
  const vw = vh * aspect
  // titles start a little below the top edge
  const top = Math.min(5.15, (vh / 2 - (24 / height) * vh) * 0.945 - 0.1) + (wide ? (vh - 12) * 0.4 : 0)
  const W = vw * (wide ? 1.12 : 1.14)
  const H = vh * 1.1
  const dist = vh / 2 / Math.tan((FOV * Math.PI) / 360)
  // the television in the opening photograph (see television.js for where its screen is).
  // a, b = half width and half height of the screen; it hangs this far in front of the poster:
  const z = 7.6
  const photo = wide ? PHOTO.wide : PHOTO.tall
  const a = wide ? vw * 0.4 : vh * 0.565
  const pw = (2 * a) / (photo.right - photo.left), ph = (pw * photo.h) / photo.w
  const b = ((photo.bottom - photo.top) * ph) / 2
  const seen = Math.min(ph, pw / aspect) * 0.965 // how much of the photograph fits the window
  const mid = [(photo.left + photo.right) / 2, (photo.top + photo.bottom) / 2]
  const tv = { a, b, z, r: photo.r * a, pw, ph, mid, photo: wide ? 'wide' : 'tall', near: (z + (seen / vh) * dist) / dist }
  return {
    tv, wide, aspect, vw, vh, W, H, top,
    trim: Math.min(1, top / 4.75),
    gutter: wide ? 0.34 : 0.26,
    fit: Math.min(1, vw / 21), // props shrink a little on squarer screens
    dist,
    centre(r) {
      const [sx, sy] = r.span || [1, 1]
      return [(r.cell[0] + (sx - 1) / 2 - (COLS - 1) / 2) * W, -(r.cell[1] + (sy - 1) / 2 - (ROWS - 1) / 2) * H]
    },
  }
}

// ---- the camera ---------------------------------------------------------------------
export const ease = (t) => t * t * t * (t * (6 * t - 15) + 10)
const mix = (a, b, t) => a + (b - a) * t
const KEYS = ['x', 'y', 'near', 'yaw', 'pitch', 'roll']
const pose = (r, k, L) => {
  const o = r[k]
  const [cx, cy] = L.centre(r)
  let x = cx + (o.x || 0) * L.vw
  let y = cy + (o.y || 0) * L.vh
  let near = o.near ?? 1
  if (r.id === 'about' && !L.wide) {
    x = cx
    y = cy - 0.035 * L.vh
    near = k === 'from' ? 1 : 0.96
  }
  if (r.pan && r.span[0] > 1) x = cx + (k === 'from' ? 1 : -1) * 0.5 * L.W
  if (r.pan && r.span[1] > 1) y = cy + (k === 'from' ? 1 : -1) * 0.5 * L.H
  if (r.id === 'tv') { near = L.tv.near * (k === 'from' ? 1.0 : 0.95); y = cy - (0.5 - L.tv.mid[1]) * L.tv.ph }
  if (r.far) near = L.wide ? 4.42 : 4.4
  return { x, y, near, yaw: o.yaw || 0, pitch: o.pitch || 0, roll: o.roll || 0 }
}
export const blend = (a, b, t) => {
  const o = Object.fromEntries(KEYS.map((k) => [k, mix(a[k], b[k], t)]))
  o.near = Math.exp(mix(Math.log(a.near), Math.log(b.near), t)) // an even zoom, however far it goes
  return o
}

export function cameraAt(q, L) {
  let i = ROOMS.findIndex((r) => q <= r.out)
  if (i < 0) i = ROOMS.length - 1
  const r = ROOMS[i]
  if (q >= r.in || i === 0) {
    let u = Math.min(1, Math.max(0, (q - r.in) / r.stay))
    if (r.pan) u = ease(Math.min(1, Math.max(0, (u - 0.1) / 0.8))) * 0.96 + u * 0.04 // rest a moment at each end of a long poster
    return blend(pose(r, 'from', L), pose(r, 'to', L), u)
  }
  const was = ROOMS[i - 1]
  const t = (q - was.out) / r.go
  const s = ease(t)
  const a = pose(was, 'to', L)
  const b = pose(r, 'from', L)
  const o = blend(a, b, s)
  if (!r.far && !r.glide) {
    // step back from the wall mid-flight and bank into the turn
    const hop = Math.sin(Math.PI * s)
    const dx = Math.sign(Math.round(b.x - a.x))
    const down = Math.abs(b.y - a.y) > Math.abs(b.x - a.x)
    o.near += hop * 0.34
    o.roll += Math.sin(Math.PI * 2 * s) * 0.0 + hop * (down ? 0.05 : -0.035 * dx)
    o.yaw += hop * (down ? 0 : -0.16 * dx)
    o.pitch += hop * (down ? -0.16 : 0.04)
  }
  return o
}

const target = new THREE.Vector3()
export function placeCamera(camera, o, L) {
  const d = L.dist * o.near
  target.set(o.x, o.y, 0)
  camera.position.set(
    o.x + Math.sin(o.yaw) * Math.cos(o.pitch) * d,
    o.y + Math.sin(o.pitch) * d,
    Math.cos(o.yaw) * Math.cos(o.pitch) * d,
  )
  camera.up.set(Math.sin(o.roll), Math.cos(o.roll), 0)
  camera.lookAt(target)
}

// how far through a room we are: 0 while flying in, 1 as we leave
export const within = (r, q) => Math.min(1, Math.max(0, (q - (r.in - r.go * 0.45)) / (r.stay + r.go * 0.45)))
