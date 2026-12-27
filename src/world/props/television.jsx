// Where the visit starts. An old computer monitor (a photograph made in Blender, see
// public/tv) has the CONVERGE poster on its screen. Scrolling carries the camera through
// the glass and into that poster. Press.jsx mixes the photograph and the picture together.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Prop, Room, sizeOf, useModel } from '../parts'
import { toShapes } from '../kit'
import { posterMaterial, pressMaterial } from '../print'
import { heroOnPhone } from '../../plan'
import { story } from '../../story'
import letters from '../lettering.json'

const { PI, sin, cos, min, max } = Math
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)

// ---- the photograph -----------------------------------------------------------------
function usePhoto(which) {
  useEffect(() => {
    let live = true
    const loader = new THREE.TextureLoader()
    const get = (n) => loader.loadAsync(`${import.meta.env.BASE_URL}tv/${which}-${n}.webp`).then((t) => { t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t })
    Promise.all(['set', 'room', 'glow', 'mask'].map(get)).then(([set, room, glow, mask]) => {
      if (!live) return
      const u = pressMaterial.uniforms
      u.tSet.value = set; u.tRoom.value = room; u.tGlow.value = glow; u.tMask.value = mask
      story.photo = true
    }).catch(() => { story.photo = 'missing' })
    return () => { live = false }
  }, [which])
}

// ---- lettering with a fat ink outline, like a sticker ----------------------------------
function Sticker({ word, ink, fat = 0.2, group, ...rest }) {
  const g = useModel((k) => {
    for (const s of toShapes(letters[word].s)) k.cut(s, 0.3 + fat * 0.6, 'ink', [0, 0, 0.1], undefined, fat)
    for (const s of toShapes(letters[word].s)) k.cut(s, 0.2, ink, [0, 0, 0.42], undefined, 0)
  }, [word, fat])
  return <group ref={group} {...rest}><Prop of={g} /></group>
}

const star = (k, r, q, n, ink, z, wide = 1) => {
  const s = []
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2 + 0.05, m = (i % 2 ? q : r) * (1 + 0.08 * sin(i * 2.7)); s.push([cos(a) * m * wide, sin(a) * m]) }
  k.cut(s, 0.12, ink, [0, 0, z], undefined, 0)
}

// ---- the boombox ----------------------------------------------------------------------
function box(k) {
  k.box([9.8, 4.7, 2.2], 'red', [0, 0, 0], undefined, 0.34)
  k.box([9.5, 0.34, 2.3], 'maroon', [0, -1.9, 0], undefined, 0.1)
  k.box([9.3, 1.12, 0.16], 'paper', [0, 1.55, 1.08], undefined, 0.06)
  k.box([9.3, 2.85, 0.12], 'ink', [0, -0.5, 1.08], undefined, 0.1)
  // handle
  k.tube([[-3.9, 1.9, 0], [-3.95, 3.0, 0], [-3.4, 3.5, 0], [0, 3.62, 0], [3.4, 3.5, 0], [3.95, 3.0, 0], [3.9, 1.9, 0]], 0.17, 'paper', 70)
  k.box([4.2, 0.52, 0.56], 'ink', [0, 3.6, 0], undefined, 0.2)
  for (const s of [-1, 1]) k.disc(0.42, 0.5, 'gold', [s * 3.9, 1.95, 0.5], 28)
  // tuner: a scale with ticks and numbers
  k.box([4.7, 0.62, 0.1], 'gold', [-1.9, 1.62, 1.17], undefined, 0.04)
  for (let i = 0; i < 24; i++) k.box([0.035, i % 4 ? 0.14 : 0.26, 0.05], 'ink', [-4.1 + i * 0.19, i % 4 ? 1.44 : 1.5, 1.23], undefined, 0)
  ;['88', '94', '100', '108'].forEach((n, i) => k.text(n, 0.17, 'ink', [-3.85 + i * 1.28, 1.78, 1.22], undefined, { deep: 0.02 }))
  // knobs and switches
  for (const [i, c] of ['blue', 'teal', 'blue'].entries()) { k.disc(0.36, 0.34, c, [1.35 + i * 0.95, 1.55, 1.25], 30); k.disc(0.27, 0.4, 'paper', [1.35 + i * 0.95, 1.55, 1.27], 30); k.box([0.07, 0.26, 0.06], 'ink', [1.35 + i * 0.95 + 0.05, 1.63, 1.49], [0, 0, -0.5 + i * 0.6], 0) }
  k.box([0.5, 0.3, 0.2], 'red', [4.15, 1.72, 1.2], undefined, 0.06); k.box([0.5, 0.3, 0.2], 'gold', [4.15, 1.34, 1.2], undefined, 0.06)
  // speaker rings
  for (const s of [-1, 1]) {
    const x = s * 3.2
    k.disc(1.42, 0.2, 'paper', [x, -0.5, 1.16], 56); k.disc(1.27, 0.24, 'maroon', [x, -0.5, 1.17], 56)
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + 0.39; k.disc(0.055, 0.08, 'ink', [x + cos(a) * 1.345, -0.5 + sin(a) * 1.345, 1.27], 12) }
  }
  // cassette door
  k.box([2.9, 1.75, 0.2], 'paper', [0, -0.22, 1.12], undefined, 0.12)
  k.box([2.62, 1.45, 0.1], 'ink', [0, -0.22, 1.21], undefined, 0.08)
  k.box([2.3, 1.12, 0.1], 'gold', [0, -0.22, 1.25], undefined, 0.06)
  k.box([2.3, 0.24, 0.05], 'red', [0, 0.17, 1.3], undefined, 0); k.box([1.5, 0.5, 0.05], 'paper', [0, -0.28, 1.3], undefined, 0.1)
  k.text('SIDE A', 0.15, 'paper', [0, 0.17, 1.33], undefined, { deep: 0.02 })
  // piano keys
  for (let i = 0; i < 6; i++) k.box([0.42, 0.46, 0.5], i === 1 ? 'red' : 'paper', [-1.2 + i * 0.48, -1.48, 1.2], [0.25, 0, 0], 0.05)
  for (const s of [-1, 1]) k.box([1.4, 0.3, 1.6], 'ink', [s * 3.2, -2.45, 0], undefined, 0.08)
  // aerial
  k.bar([4.2, 2.1, -0.7], [6.3, 6.1, -0.9], 0.11, 'paper'); k.ball(0.17, 'gold', [6.32, 6.16, -0.9]); k.disc(0.24, 0.3, 'ink', [4.2, 2.15, -0.7], 20)
}
function cone(k) {
  k.at([0, 0, 0], [PI / 2, 0, 0], () => {
    k.turn([[1.12, 0.12], [0.95, 0.16], [0.5, -0.2], [0.44, -0.18]].reverse(), 'ink')
    k.turn([[1.13, 0.13], [1.04, 0.2], [0.95, 0.15]].reverse(), 'gold')
  })
  k.ball(0.47, 'gold', [0, 0, -0.18], [1, 1, 0.7])
}
function reel(k) {
  k.disc(0.24, 0.1, 'ink', undefined, 28)
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; k.box([0.09, 0.06, 0.12], 'paper', [cos(a) * 0.13, sin(a) * 0.13, 0.02], [0, 0, a], 0) }
}

// ---- what else is on the broadcast --------------------------------------------------------
const quiet = { quiet: true, deep: 0.02, gap: 0.11 }
const pill = (ink, words) => (k) => {
  k.box([6.6, 1.35, 0.12], ink, undefined, undefined, 0.055)
  k.box([6.34, 1.09, 0.14], 'paper', undefined, undefined, 0.05)
  k.text(words, 0.45, ink, [0, 0, 0.08], undefined, quiet)
}
function facts(k) {
  k.box([7, 3.9, 0.2], 'ink', undefined, undefined, 0.09)
  k.text('9 EVENTS', 0.55, 'gold', [-0.7, 1.1, 0.11], undefined, quiet)
  k.text('2 WORKSHOPS', 0.35, 'paper', [-0.7, 0.05, 0.11], undefined, quiet)
  k.text('1 AUCTION', 0.46, 'red', [-0.7, -1.0, 0.11], undefined, quiet)
}
function starts(k) {
  k.disc(0.34, 0.26, 'red', [-1.35, 1.1, 0.02], 32)
  k.box([7, 3.9, 0.2], 'ink', undefined, undefined, 0.09)
  k.text('STARTS', 0.52, 'paper', [1.1, 1.1, 0.11], undefined, quiet)
  k.text('6 MARCH', 0.62, 'gold', [0.65, -0.55, 0.11], undefined, quiet)
}

export default function Television({ L }) {
  usePhoto(L.tv.photo)
  const wide = L.wide, { a, b, z } = L.tv, z0 = L.dist * L.tv.near
  const at = (v, depth = 0) => (v * (z0 - depth)) / (z0 - z) // from the glass back to where the thing stands
  const body = useModel(box), cn = useModel(cone), rl = useModel(reel), needle = useModel((k) => k.box([0.09, 0.62, 0.14], 'red', undefined, undefined, 0))
  const bars = useModel((k) => { k.box([0.17, 1, 0.1], 'teal', [0, 0.5, 0], undefined, 0) })
  const burst = useModel((k) => { star(k, 6.5, 4.7, 18, 'gold', 0.1, 1.02) })
  const pl = useModel(pill('blue', 'IEM GURUKUL')), pr = useModel(pill('red', 'KOLKATA'))
  const fa = useModel(facts), st = useModel(starts)
  const sheet = useMemo(() => posterMaterial({ a: 'paper', b: 'paper' }), [])
  const P = useMemo(() => (wide ? null : heroOnPhone(L)), [L])
  const last = useRef(1), r = {}
  for (const n of ['title', 'slim', 'days', 'year', 'burst', 'box', 'c1', 'c2', 'r1', 'r2', 'needle', 'eq', 'extra', 'spare', 'sway']) r[n] = useRef()
  useEffect(() => r.spare.current.layers.set(1), [])

  useFrame(() => {
    const s = story, t = s.calm ? 0 : s.time
    if (!s.tv && s.p > 6 && s.p < 31 && last.current === 0) return
    // k = 1 while we watch from the desk, 0 once we are inside the poster
    const k = s.tv && s.pose ? ease(min(1, max(0, Math.log(s.pose.near) / Math.log(L.tv.near)))) : 0
    last.current = k
    const put = (ref, desk, inside) => { const m = ref.current; m.position.set(mix(inside[0], desk[0], k), mix(inside[1], desk[1], k), mix(inside[2], desk[2], k)); m.scale.setScalar(mix(inside[3], desk[3], k)) }
    const W = at(a), H = at(b)
    // the wide title is for the broadcast (and big screens), the slim one for phones
    const slim = !wide && k < 0.42
    r.title.current.visible = !slim
    r.slim.current.visible = slim
    const tw = sizeOf('conv')
    const inW = wide ? min(L.vw * 0.84, (tw.w / tw.h) * 4.75 * L.trim) : L.vw * 1.5
    put(r.title, [0, H * 0.91 - (tw.h * (W * 1.84)) / tw.w / 2, 0.1, (W * 1.84) / tw.w], [0, L.top - (tw.h * inW) / tw.w / 2 - 0.05, 0.1, inW / tw.w])
    if (P) {
      const sw = P.wide / sizeOf('conv_t').w
      put(r.slim, [0, H * 0.4, 0.1, sw * 1.6], [0, P.top - P.title / 2, 0.1, sw])
      r.slim.current.scale.y *= P.squash
    }
    const row = H * 0.13, small = W * 0.6
    put(r.days, [-W * 0.62, row, 0.1, small / 6], wide ? [-L.vw * 0.355, -1.75, 0.1, min(0.95, (L.vw * 0.2) / 6)] : [-L.vw * 0.235, P.row, 0.1, P.small / 2.2])
    put(r.year, [W * 0.62, row, 0.1, small / 5.4], wide ? [L.vw * 0.355, -1.75, 0.1, min(1, (L.vw * 0.2) / 5.4)] : [L.vw * 0.235, P.row, 0.1, P.small / 2.3])
    put(r.burst, [0, -H * 0.36, 0, W / 9.6], wide ? [0, -2.1, 0, min(0.95, L.vw / 26)] : [-L.vw * 0.03, P.mid - P.box * 0.08, 0, P.box / 15])
    put(r.box, [0, at(-b * 0.45, 3.4), 3.4, (at(a, 3.4) * 0.86) / 9.8], wide ? [0, -2.7, 3.4, min(0.84, L.vw * 0.0325)] : [-L.vw * 0.05, (P.mid - P.box * 0.1) * 0.944, 2.2, Math.min((L.vw * 0.8) / 9.8, P.box / 9) * 0.944])
    const beat = Math.pow(0.5 + 0.5 * sin(t * 7.4), 3)
    r.sway.current.rotation.set(0.1 + (1 - k) * 0.04, -0.2 + sin(t * 0.6) * 0.07 + (s.p > 1.75 ? min(1, (s.p - 1.75) / 2) * 0.34 : 0), -0.075 + sin(t * 3.7) * 0.012)
    r.sway.current.position.y = beat * 0.07
    for (const c of [r.c1, r.c2]) c.current.position.z = 1.2 + beat * 0.16
    r.r1.current.rotation.z = r.r2.current.rotation.z = -t * 1.5
    r.needle.current.position.x = -1.95 + sin(t * 0.35) * 1.9
    r.eq.current.children.forEach((m, i) => { m.scale.y = s.calm ? 0.4 : 0.12 + 0.42 * Math.abs(sin(t * (3.1 + (i % 4) * 0.9) + i * 1.3)) })
    // facts at the foot of the broadcast fall away as we go in
    const x = r.extra.current
    x.visible = k > 0.02
    x.position.y = -(1 - k) * L.vh * (wide ? 0.8 : 0.5)
    r.spare.current.visible = s.tv
  })

  const pw = (W) => W / 7
  const W = at(a), H = at(b)
  return (
    <Room id="hero" L={L} look={{ a: 'paper', b: 'paper' }}>
      <mesh ref={r.spare} material={sheet} scale={[L.vw * 4, L.vh * 4, 1]} position={[0, 0, -0.06]}><planeGeometry /></mesh>
      <group ref={r.burst}><Prop of={burst} /></group>
      <Sticker word="conv" ink="blue" fat={0.24} group={r.title} />
      <Sticker word="conv_t" ink="blue" fat={0.1} group={r.slim} />
      <Sticker word={wide ? 'days' : 'days_p'} ink="gold" fat={wide ? 0.17 : 0.1} group={r.days} />
      <Sticker word={wide ? 'year' : 'year_p'} ink="red" fat={wide ? 0.17 : 0.1} group={r.year} />
      <group ref={r.extra}>
        <group position={[-W * 0.665, -H * 0.17, 0.4]} scale={pw(W * 0.5)}><Prop of={pl} /></group>
        <group position={[W * 0.665, -H * 0.17, 0.4]} scale={pw(W * 0.5)}><Prop of={pr} /></group>
        <group position={[-W * 0.64, -H * 0.62, 0.4]} scale={pw(W * 0.58)}><Prop of={fa} /></group>
        <group position={[W * 0.64, -H * 0.62, 0.4]} scale={pw(W * 0.58)}><Prop of={st} /></group>
      </group>
      <group ref={r.box}>
        <group ref={r.sway}>
          <Prop of={body} />
          <group ref={r.c1} position={[-3.2, -0.5, 1.2]}><Prop of={cn} /></group>
          <group ref={r.c2} position={[3.2, -0.5, 1.2]}><Prop of={cn} /></group>
          <group ref={r.r1} position={[-0.45, -0.28, 1.36]}><Prop of={rl} /></group>
          <group ref={r.r2} position={[0.45, -0.28, 1.36]}><Prop of={rl} /></group>
          <group ref={r.needle} position={[-1.9, 1.62, 1.25]}><Prop of={needle} /></group>
          <group ref={r.eq} position={[-1.24, -1.12, 1.18]}>{[...Array(12)].map((_, i) => <Prop key={i} of={bars} position={[i * 0.225, -0.02, 0]} scale={[1, 0.3, 1]} />)}</group>
        </group>
      </group>
    </Room>
  )
}
