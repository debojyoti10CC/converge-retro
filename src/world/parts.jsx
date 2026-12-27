import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { build, plane, toShapes } from './kit'
import { pictureMaterial, posterMaterial, propMaterial } from './print'
import { END, ROOMS, room, share, within } from '../plan'
import { story } from '../story'
import letters from './lettering.json'

// a finished model
export const Prop = ({ of, ...rest }) => <mesh geometry={of} material={propMaterial} {...rest} />

// build a model once, when it is first needed
export const useModel = (fn, deps = []) => useMemo(() => build(fn), deps)

// run something each frame, but only while this room is on or near the screen
export function useTick(id, fn) {
  const saved = useRef(fn)
  saved.current = fn
  const ran = useRef(0)
  useFrame(() => {
    const r = room[id]
    const next = ROOMS[r.i + 1]
    const p = story.p
    const close = (id === 'hero' && p < room.idea.in) || p > r.in - r.go - 0.2 && p < r.out + (next?.go ?? 0) + 0.2
    if (close || p > END - 3 || ran.current < 2) {
      ran.current++
      saved.current(within(r, p), story)
    }
  })
}

// t mapped from [a, b] to [0, 1], eased
export const step = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x) }

const unitPlane = new THREE.PlaneGeometry(1, 1)

export function Poster({ r, L, look }) {
  const m = useMemo(() => posterMaterial(look), [])
  const [sx, sy] = r.span || [1, 1]
  const w = L.W * sx - L.gutter, h = L.H * sy - L.gutter
  m.uniforms.uSize.value.set(w, h)
  m.uniforms.uCentre.value.set(...(L.wide || !look.tallCentre ? look.centre || [0, 0] : look.tallCentre))
  const ref = useRef()
  useEffect(() => ref.current.layers.set(1), [])
  useTick(r.id, (t, s) => { m.uniforms.uGo.value = s.calm ? 0 : s.time * (look.go || 0) })
  return <mesh ref={ref} geometry={unitPlane} material={m} scale={[w, h, 1]} />
}

// every poster on the wall, so Press can skip the ones out of view
export const rooms = new Set()
// pictures waiting to be sent to the graphics card, one per frame
export const waiting = []

export function Room({ id, L, look, children }) {
  const r = room[id]
  const [cx, cy] = L.centre(r)
  const group = useRef()
  useEffect(() => {
    const [sx, sy] = r.span || [1, 1]
    const me = { id, group: group.current, x: cx, y: cy, w: L.W * sx, h: L.H * sy }
    rooms.add(me)
    return () => rooms.delete(me)
  }, [L])
  return (
    <group ref={group} position={[cx, cy, 0]}>
      <Poster r={r} L={L} look={look} />
      {children}
    </group>
  )
}

export function Letters({ word, ink, deep = 0.22, ...rest }) {
  const g = useModel((k) => {
    for (const s of toShapes(letters[word].s)) k.cut(s, deep, ink, [0, 0, deep / 2], undefined, 0)
  }, [word])
  return <Prop of={g} {...rest} />
}
export const sizeOf = (word) => letters[word]

// place a word so it fits a box: [centre x, top y, width]
export function LettersIn({ word, ink, x, top, width, tall = 99, tilt = 0, stretch = 1 }) {
  const { w, h } = letters[word]
  const s = Math.min(width / w, tall / (h * stretch))
  return <Letters word={word} ink={ink} position={[x, top - (h * s * stretch) / 2, 0.02]} rotation={[0, 0, tilt]} scale={[s, s * stretch, 1]} />
}

// Where a room's lettering and drawing go on a phone (null on wide screens, which are
// laid out by hand). The drawing hangs in front of the wall, so it looks a little bigger
// and further from the middle than it is: undo that here.
//   box: [left, right, bottom, top] of the drawing at full size, over its whole animation
export function onPhone(L, id, [x0, x1, y0, y1], opts) {
  if (L.wide) return null
  const z = 4, near = (L.dist - z) / L.dist
  const p = share(L, id, id, { w: x1 - x0, h: y1 - y0 }, opts)
  const s = p.s * near
  return {
    letters: { word: id + '_p', x: 0, top: p.top, width: p.width, tall: p.title, stretch: p.stretch },
    position: [(-(x0 + x1) / 2) * s, p.mid * near - ((y0 + y1) / 2) * s, z],
    scale: s, centre: [0, p.mid], mid: p.mid, h: p.h,
  }
}

// a picture drawn with canvas, used as a printed surface
export function useSheet(w, h, draw, deps = []) {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const map = new THREE.CanvasTexture(c)
    map.colorSpace = THREE.NoColorSpace
    map.anisotropy = 4
    const redraw = (...a) => { draw(c.getContext('2d'), w, h, ...a); map.needsUpdate = true }
    redraw()
    return { material: pictureMaterial(map), redraw, send: () => waiting.push(map) }
  }, deps)
}
export function Sheet({ sheet, w, h, bend = 0, seg = 1, ...rest }) {
  const g = useMemo(() => plane(w, h, bend, seg), [w, h, bend, seg])
  return <mesh geometry={g} material={sheet.material} {...rest} />
}
