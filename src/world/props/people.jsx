// The crew wall, last year's snapshots, the telephone, and the last look at everything.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { LettersIn, Letters, Prop, Room, Sheet, sizeOf, step, useModel, useSheet, useTick } from '../parts'
import { crew, photos } from '../../content'
import { INK } from '../inks'
import { paperMap, room, within } from '../../plan'
import { story } from '../../story'

const { PI, sin, cos, min, max, floor } = Math
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
const base = import.meta.env.BASE_URL

// ---- crew -------------------------------------------------------------------------
const GROUNDS = [['red', 'gold'], ['blue', 'sky'], ['gold', 'red'], ['teal', 'gold'], ['maroon', 'orange'], ['sky', 'blue'], ['orange', 'paper'], ['blue', 'red'], ['red', 'pink'], ['gold', 'teal'], ['teal', 'pink']]
const TILT = [0.03, -0.035, 0.02, -0.025, 0.035, -0.02, 0.03, -0.03, 0.022, -0.034, 0.02]
function Portrait({ i, w, ...rest }) {
  const [name, role, file] = crew[i]
  const [ground, sun] = GROUNDS[i]
  const face = useRef()
  const sheet = useSheet(520, 700, (g, W, H) => {
    g.fillStyle = INK.paper; g.fillRect(0, 0, W, H)
    g.save(); g.beginPath(); g.rect(20, 20, W - 40, H - 158); g.clip()
    g.fillStyle = INK[ground]; g.fillRect(0, 0, W, H)
    g.fillStyle = INK[sun]
    if (i % 3 === 0) { g.beginPath(); g.arc(W / 2, 268, 192, 0, 7); g.fill() }
    else if (i % 3 === 1) for (let a = 0; a < 18; a++) { g.beginPath(); g.moveTo(W / 2, 300); g.arc(W / 2, 300, 700, (a / 9) * PI, ((a + 0.5) / 9) * PI); g.fill() }
    else for (let r = 5; r > 0; r--) { g.fillStyle = INK[r % 2 ? sun : ground]; g.beginPath(); g.arc(W / 2, 300, r * 74, 0, 7); g.fill() }
    if (face.current) {
      const im = face.current, k = min((H - 200) / im.height, ((W - 40) * 1.04) / im.width)
      g.filter = 'grayscale(1) contrast(1.06)'
      g.drawImage(im, (W - im.width * k) / 2, H - 137 - im.height * k, im.width * k, im.height * k)
      g.filter = 'none'
    }
    g.restore()
    g.fillStyle = INK.ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
    let s = 46; g.font = `${s}px Caprasimo`
    while (g.measureText(name).width > W - 44) g.font = `${--s}px Caprasimo`
    g.fillText(name, W / 2, H - 76)
    g.font = '600 32px "Jost Variable"'; g.fillStyle = INK.red === ground ? INK.blue : '#c42a17'
    g.fillText(role, W / 2, H - 32)
  })
  useEffect(() => { load(`${base}crew/${file}.webp`).then((im) => { face.current = im; sheet.redraw(); sheet.send() }) }, [])
  const card = useModel((k) => k.box([w * 1.0, w * 1.346, 0.1], 'paper', [0, 0, -0.06], undefined, 0), [w])
  return <group {...rest}><Prop of={card} /><Sheet sheet={sheet} w={w * 0.99} h={w * 1.336} /></group>
}
export function Crew({ L }) {
  const cards = useRef()
  const wide = L.wide
  const H = L.H * 2
  const { spots, size, title } = useMemo(() => {
    const spots = []
    if (wide) {
      // two beside the title, then four, then five
      const head = L.H * 0.5 + L.top + (L.vh - 12) / 2 - 0.1, foot = -L.H * 0.5 - L.vh / 2 + 0.7
      const size = min(L.vw * 0.168, (head - foot) / 3 / 1.44), tall = size * 1.36
      const row = [head - tall / 2, (head + foot) / 2, foot + tall / 2]
      for (const c of [0.62, 1.62]) spots.push([c * L.vw * 0.226, row[0]])
      for (let j = 0; j < 4; j++) spots.push([(j - 1.5) * L.vw * 0.236, row[1]])
      for (let j = 0; j < 5; j++) spots.push([(j - 2.26) * L.vw * 0.177, row[2]])
      return { spots, size, title: [-L.vw * 0.23, head, min(L.vw * 0.42, 9.6), tall * 0.98] }
    }
    // phones: the title on the left beside the Register ticket, then two columns of portraits
    const top = L.H * 0.5 + L.vh / 2 - L.px(20), foot = -L.H * 0.5 - L.vh / 2 + L.safe + L.px(26)
    const { w, h } = sizeOf('crew_p'), span = L.vw * 0.58
    const first = top - (span * h) / w - L.px(20), gy = (first - foot) / 6.05, size = min(L.vw * 0.43, gy / 1.42)
    for (let i = 0; i < 11; i++) spots.push([(i % 2 ? 1 : -1) * min(L.vw * 0.232, size * 0.6), first - size * 0.68 - floor(i / 2) * gy - (i % 2) * gy * 0.45])
    return { spots, size, title: [-L.vw / 2 + L.px(18) + span / 2, top, span, 99, 'crew_p'] }
  }, [L])
  useTick('crew', (t, s) => {
    cards.current.children.forEach((g, i) => {
      const e = step(t * 1.15, i * 0.028, i * 0.028 + 0.16)
      g.position.z = 0.35 + (1 - e) * 5
      g.rotation.set((1 - e) * 0.9, 0, TILT[i] + (1 - e) * TILT[i] * 10 + (s.calm ? 0 : sin(s.time * 0.9 + i) * 0.006))
    })
  })
  return (
    <Room id="crew" L={L} look={{ a: 'paper', b: 'gold', pattern: 'rays', amount: 12, c: 'paper', centre: [0, H * 0.18] }}>
      <LettersIn word={title[4] || 'crew'} ink="red" x={title[0]} top={title[1]} width={title[2]} tall={title[3]} />
      <group ref={cards}>{spots.map((p, i) => <Portrait key={crew[i][2]} i={i} w={size} position={[p[0], p[1], 0.35]} />)}</group>
    </Room>
  )
}

// ---- flashback --------------------------------------------------------------------
function instant(k) {
  k.box([5.6, 4.2, 2.2], 'paper', [0, 0, 0], undefined, 0.4)
  k.box([5.7, 1.5, 2.6], 'red', [0, -1.45, 0.1], undefined, 0.3)
  ;['red', 'orange', 'gold', 'sky', 'blue'].forEach((c, i) => k.box([0.19, 2.5, 0.06], c, [-2.2 + i * 0.19, 0.6, 1.11], undefined, 0))
  k.box([4.2, 0.24, 0.2], 'ink', [0, -1.75, 1.42], undefined, 0.05)
  k.disc(1.35, 0.5, 'ink', [0.35, 0.15, 1.2], 56)
  k.disc(1.05, 0.8, 'paper', [0.35, 0.15, 1.3], 56)
  k.disc(0.78, 0.95, 'ink', [0.35, 0.15, 1.36], 48)
  k.disc(0.4, 1.0, 'blue', [0.35, 0.15, 1.36], 36)
  k.disc(0.14, 1.04, 'paper', [0.22, 0.32, 1.36], 20)
  k.box([1.5, 0.75, 0.2], 'gold', [1.65, 1.5, 1.1], undefined, 0.08)
  k.box([0.8, 0.6, 0.2], 'ink', [-0.5, 1.55, 1.1], undefined, 0.1)
  k.cyl(0.36, 0.3, 'red', [-1.75, 2.15, 0.1], undefined, 28)
  k.box([2.2, 0.4, 1.2], 'ink', [0.9, 2.2, 0], undefined, 0.12)
}
const LEAN = [0.09, -0.07, 0.05, -0.1, 0.08, -0.05, 0.06, -0.08, 0.04, -0.06, 0.1, -0.04]
function Snap({ n, i, w, ...rest }) {
  const pic = useRef()
  const portrait = n === 17 || n === 19
  const W = 560, H = 560
  const sheet = useSheet(W, H, (g) => {
    g.fillStyle = '#fdf4de'; g.fillRect(0, 0, W, H)
    g.fillStyle = INK.ink; g.fillRect(26, 26, W - 52, H - 128)
    if (!pic.current) return
    const im = pic.current, bw = W - 52, bh = H - 128, k = max(bw / im.width, bh / im.height), iw = im.width * k, ih = im.height * k
    g.save(); g.beginPath(); g.rect(26, 26, bw, bh); g.clip()
    g.filter = 'saturate(.82) contrast(1.08) sepia(.16)'
    g.drawImage(im, 26 + (bw - iw) / 2, 26 + (bh - ih) * (portrait ? 0.2 : 0.5), iw, ih)
    g.restore()
  })
  useEffect(() => { load(`${base}photos/${n}.jpg`).then((im) => { pic.current = im; sheet.redraw(); sheet.send() }) }, [])
  const card = useModel((k) => k.box([w, w, 0.07], 'paper', [0, 0, -0.045], undefined, 0), [w])
  return <group {...rest}><Prop of={card} /><Sheet sheet={sheet} w={w * 0.995} h={w * 0.995} /></group>
}
export function Flash({ L }) {
  const cam = useModel(instant), all = useRef(), snaps = useRef()
  const wide = L.wide, W = L.W * 2
  // phones: title on the left beside the Register ticket, the camera tucked under its corner
  const P = useMemo(() => {
    if (wide) return null
    const { w, h } = sizeOf('flash_p'), width = L.vw * 0.54, top = L.vh / 2 - L.px(20)
    const tall = min((width * h) / w, L.vh * 0.31), size = L.vw * 0.31
    return { word: 'flash_p', x: W / 2 - L.W * 0.5 - L.vw / 2 + L.px(18) + ((tall * w) / h) / 2, top, width, tall, size, cam: top - tall + size * 0.3 }
  }, [L])
  const { spots, size } = useMemo(() => {
    const out = []
    if (wide) {
      const w = min(5.3, L.vw * 0.27), x0 = W / 2 - L.vw * 0.72, x1 = -W / 2 + w * 0.62
      for (let i = 0; i < 12; i++) out.push([x0 + ((x1 - x0) * floor(i / 2)) / 5 + (i % 2 ? -0.5 : 0.4), (i % 2 ? -1 : 1) * (L.vh * 0.235) + sin(i * 2.4) * 0.35 - 0.15])
      return { spots: out, size: w }
    }
    // phone: four prints under the camera, eight on the second half
    const a = W / 2 - L.W * 0.5, b = -W / 2 + L.W * 0.5, foot = -L.vh / 2 + L.safe + L.px(22)
    const under = P.top - P.tall - L.px(10)
    const w = min(L.vw * 0.45, (under - foot) / 2.2)
    for (let i = 0; i < 4; i++) out.push([a + (i % 2 ? -1 : 1) * L.vw * 0.235, under - (under - foot) * (i < 2 ? 0.26 : 0.76) + (i % 2 ? -0.05 : 0.03) * w])
    const head = L.vh / 2 - L.px(22), gy = (head - foot) / 4, v = min(L.vw * 0.45, gy / 1.06)
    for (let i = 0; i < 8; i++) out.push([b + (i % 2 ? -1 : 1) * L.vw * 0.235, head - gy * (floor(i / 2) + 0.5) + (i % 2 ? -0.05 : 0.05) * v, v / w])
    return { spots: out, size: w }
  }, [L])
  const cx = wide ? W / 2 - L.vw * 0.27 : W / 2 - L.W * 0.5 + L.vw * 0.3
  const cy = wide ? -3.0 : P.cam
  useTick('flash', (t, s) => {
    all.current.rotation.set(0.12, -0.3 + t * 0.5, 0.06)
    snaps.current.children.forEach((g, i) => {
      // every print slides out of the camera and lands on the wall
      const go = wide ? 0.02 + i * 0.045 : i < 4 ? 0.02 + i * 0.03 : 0.42 + i * 0.02 // phones: the last eight wait until the title has gone by
      const e = step(t * 1.25, go, go + 0.18), [x, y, zoom = 1] = spots[i]
      g.position.set(cx + (x - cx) * e, cy - 1.2 + (y - cy + 1.2) * e, 0.4 + (i % 3) * 0.25 + sin(PI * e) * 3.2)
      g.rotation.set(0, sin(PI * e) * 0.7, LEAN[i] * e + (1 - e) * 0.8)
      g.scale.setScalar((0.5 + 0.5 * e) * zoom)
    })
  })
  return (
    <Room id="flash" L={L} look={{ a: 'teal', b: 'teal' }}>
      <LettersIn word="flash" ink="gold" {...(P || { x: W / 2 - L.vw * 0.29, top: L.top, width: min(6.4, L.vw * 0.33), tall: 5.3 * L.trim })} />
      <group ref={snaps}>{photos.map((n, i) => <Snap key={n} n={n} i={i} w={size} />)}</group>
      <group position={[cx, cy, 3.2]} scale={wide ? 0.72 : P.size / 6.4}><group ref={all}><Prop of={cam} /></group></group>
    </Room>
  )
}

// ---- telephone --------------------------------------------------------------------
function phone(k) {
  const side = [[2.6, 0], [2.6, 0.5], [0.7, 2.3], [-0.2, 2.9], [-1.5, 2.9], [-2.2, 1.6], [-2.3, 0]]
  k.cut(side, 5.0, 'gold', [0, 0, 0], [0, -PI / 2, 0], 0.26)
  k.box([5.7, 0.3, 5.3], 'ink', [0, -0.14, 0.12], undefined, 0.12)
  for (const s of [-1, 1]) { k.box([0.7, 0.7, 1.5], 'gold', [s * 1.6, 3.1, -0.85], undefined, 0.18); k.box([0.5, 0.5, 0.36], 'gold', [s * 1.6, 3.6, -0.25], undefined, 0.12); k.box([0.5, 0.5, 0.36], 'gold', [s * 1.6, 3.6, -1.45], undefined, 0.12) }
}
const DIAL = Math.atan2(1.8, 1.9)
function dialPlate(k) {
  k.cyl(1.62, 0.16, 'paper', [0, 0, 0], undefined, 56)
  '1234567890'.split('').forEach((n, i) => { const a = PI * 0.28 + (i / 12) * PI * 2; k.text(n, 0.3, 'ink', [cos(a) * 1.2, 0.08, -sin(a) * 1.2], [-PI / 2, 0, 0]) })
}
function dialWheel(k) {
  const s = new THREE.Shape(); s.absarc(0, 0, 1.58, 0, PI * 2, false)
  s.holes = [...Array(10)].map((_, i) => { const a = PI * 0.28 + (i / 12) * PI * 2; const p = new THREE.Path(); p.absarc(cos(a) * 1.2, sin(a) * 1.2, 0.27, 0, PI * 2, true); return p })
  k.cut(s, 0.16, 'blue', [0, 0.24, 0], [-PI / 2, 0, 0], 0.03)
  k.cyl(0.72, 0.1, 'paper', [0, 0.36, 0], undefined, 40)
  k.text('CALL', 0.32, 'red', [0, 0.41, 0], [-PI / 2, 0, 0])
}
function handset(k) {
  const s = new THREE.Shape()
  s.moveTo(-3.1, -0.5); s.lineTo(-1.75, -0.5); s.quadraticCurveTo(-1.6, 0.12, -0.8, 0.12); s.lineTo(0.8, 0.12); s.quadraticCurveTo(1.6, 0.12, 1.75, -0.5); s.lineTo(3.1, -0.5)
  s.quadraticCurveTo(3.2, 0.85, 1.7, 0.95); s.lineTo(-1.7, 0.95); s.quadraticCurveTo(-3.2, 0.85, -3.1, -0.5)
  k.cut(s, 0.95, 'blue', undefined, undefined, 0.16)
  for (const x of [-1, 1]) { k.cyl(0.78, 0.36, 'blue', [x * 2.42, -0.6, 0], undefined, 40); k.cyl(0.66, 0.1, 'ink', [x * 2.42, -0.8, 0], undefined, 40) }
}
function cord(k) {
  const pts = []
  for (let i = 0; i <= 300; i++) {
    const t = i / 300, a = t * PI * 2 * 26
    const x = 2.6 + sin(t * PI) * 2.0 + t * 0.2, y = 0.4 - sin(t * PI) * 1.6 + t * 4.4, z = 1.2 - t * 2.2
    pts.push([x + cos(a) * 0.2, y + sin(a) * 0.2, z + sin(a * 0.5) * 0.02])
  }
  k.tube(pts, 0.055, 'ink', 620)
}
// a folded street map. The live Google map is laid over its face (see ui/LiveMap.jsx)
const FOLDS = 4
const folded = (w, h) => (k) => {
  const x = (i) => -w / 2 + (w * i) / FOLDS, z = (i) => (i % 2 ? 0.34 : 0.06)
  for (let i = 0; i < FOLDS; i++) {
    const g = new THREE.BufferGeometry()
    const [a, b, p, q] = [x(i), x(i + 1), z(i), z(i + 1)], y = h / 2
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([a, -y, p, b, -y, q, b, y, q, a, -y, p, b, y, q, a, y, p]), 3))
    g.computeVertexNormals()
    k.add(g, i % 2 ? '#eedcb2' : 'paper')
  }
}
function marker(k) {
  k.turn([[0, 0], [0.12, 0.22], [0.5, 1.0], [0.78, 1.62], [0.84, 2.02], [0.74, 2.45], [0.46, 2.74], [0, 2.86]], 'gold')
  k.disc(0.4, 0.3, 'paper', [0, 1.98, 0.72], 36)
  k.disc(0.2, 0.36, 'red', [0, 1.98, 0.74], 28)
}
const streets = (g, W, H) => {
  // only seen for a moment before the live map arrives, and on the far view of the wall
  g.fillStyle = '#f3e7c8'; g.fillRect(0, 0, W, H)
  g.save(); g.translate(W / 2, H / 2); g.rotate(-0.45)
  g.fillStyle = '#bfd9a4'; g.fillRect(-W * 0.62, -H * 0.1, W * 0.36, H * 0.24); g.fillRect(W * 0.02, H * 0.2, W * 0.24, H * 0.2)
  g.fillStyle = '#8cc3e8'; g.fillRect(W * 0.34, -H, W, H * 1.3)
  g.strokeStyle = '#fff8e6'; g.lineWidth = W * 0.022
  for (let i = -6; i < 7; i++) { g.beginPath(); g.moveTo(-W, i * H * 0.15); g.lineTo(W * 0.33, i * H * 0.15); g.moveTo(i * W * 0.17 - W * 0.02, -H); g.lineTo(i * W * 0.17 - W * 0.02, H); g.stroke() }
  g.strokeStyle = '#f3b63a'; g.lineWidth = W * 0.032; g.beginPath(); g.moveTo(W * 0.33, -H); g.lineTo(W * 0.33, H); g.stroke()
  g.restore()
}

export function Ring({ L }) {
  const a = useModel(phone), b = useModel(dialPlate), c = useModel(dialWheel), d = useModel(handset), e = useModel(cord)
  const M = paperMap(L), iw = M.w - M.edge * 2, ih = M.h - M.edge * 2, face = 0.38
  const sheet = useModel(folded(M.w, M.h), [L]), pin = useModel(marker)
  const print = useSheet(700, 640, streets)
  const wheel = useRef(), hand = useRef(), all = useRef(), map = useRef(), drop = useRef()
  const { camera, size } = useThree()
  useEffect(() => {
    const v = new THREE.Vector3()
    story.corners = () => {
      const m = map.current
      if (!m) return null
      m.updateWorldMatrix(true, false)
      return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => {
        v.set((x * iw) / 2, (y * ih) / 2, face).applyMatrix4(m.matrixWorld).project(camera)
        return [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height]
      })
    }
    return () => { story.corners = null }
  }, [L, size])
  useTick('ring', (t, s) => {
    const q = s.calm ? 0 : s.time % 7
    wheel.current && (wheel.current.rotation.y = -(step(t, 0.25, 0.42) - step(t, 0.42, 0.6)) * 2.6 - (step(q, 3, 3.8) - step(q, 3.8, 5.0)) * 1.7)
    if (hand.current) {
      const up = step(t, 0.45, 0.72)
      const buzz = !s.calm && t < 0.45 ? sin(s.time * 55) * 0.02 * (s.time % 2.4 < 1.1 ? 1 : 0) : 0
      hand.current.position.set(up * 0.25, 4.15 + up * 1.25, -0.85 + up * 0.4)
      hand.current.rotation.z = up * 0.24 + buzz
      all.current.rotation.y = -0.5 + t * 0.25
    }
    // the pin drops into place, with a little bounce
    const k = step(t, 0.12, 0.34)
    drop.current.visible = k > 0 // waits out of sight, or it would poke into the poster above
    drop.current.position.y = M.h / 2 - 0.3 + (1 - k) * 7 + (s.calm ? 0 : Math.abs(sin(s.time * 1.5)) * 0.1 * k)
  })
  const w = L.wide, s = min(L.vw * 0.0145, 0.36)
  return (
    <Room id="ring" L={L} look={{ a: 'red', b: 'maroon', pattern: 'rings', amount: 3, go: 0.2, centre: [L.vw * 0.17, -0.4], tallCentre: [0, M.y] }}>
      <LettersIn word="ring" ink="paper" {...(w ? { x: -L.vw * 0.262, top: L.top, width: min(8.6, L.vw * 0.42), tall: L.cap('ring', 5.8 * L.trim) } : { word: 'ring_p', x: 0, top: M.top, width: L.vw * 0.9, tall: M.title, stretch: M.stretch })} />
      <group ref={map} position={[M.x, M.y, 0.5]} rotation={[0, 0, w ? -0.028 : -0.015]}>
        <Prop of={sheet} />
        <Sheet sheet={print} w={iw} h={ih} position={[0, 0, face - 0.01]} />
        <group ref={drop} position={[-M.w * (w ? 0.3 : 0.41), M.h / 2 - 0.3, 0.7]} rotation={[0.1, 0, 0.12]} scale={w ? 0.66 : 0.48}><Prop of={pin} /></group>
      </group>
      {w && <group position={[L.vw * 0.396, 1.1, 1.4]} rotation={[0.42, 0, 0]} scale={s}>
        <group ref={all}>
          <Prop of={a} />
          <group position={[0, 1.5, 1.95]} rotation={[DIAL, 0, 0]}><Prop of={b} /><group ref={wheel}><Prop of={c} /></group></group>
          <group ref={hand}><Prop of={d} /></group>
          <Prop of={e} />
        </group>
      </group>}
    </Room>
  )
}

// ---- the whole wall ---------------------------------------------------------------
export function Finale({ L }) {
  const burst = useModel((k) => {
    const star = (r, q, n, ink, z) => { const s = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, m = (i % 2 ? q : r) * (1 + 0.07 * sin(i * 2.7)); s.push([cos(a) * m * 1.6, sin(a) * m]) } k.cut(s, 0.5, ink, [0, 0, z], undefined, 0) }
    star(17, 12.6, 22, 'red', 0)
    star(15.2, 11.2, 22, 'paper', 0.7)
  })
  const all = useRef(), runs = useRef(0), open = useRef(0)
  // phones: the burst fills the space above the closing panel
  const F = useMemo(() => {
    if (L.wide && !L.short) return { s: L.vh * 0.092, y: L.vh * 0.42 }
    const near = 4.4, over = L.panel('come'), free = L.vh - over
    return { s: Math.min((L.vw * near) / 40, (free * near) / 25) * 0.95, y: (over / 2) * near * 0.945 }
  }, [L])
  // runs every frame, near or far, so the burst always folds away when you leave
  useFrame(() => {
    const t = within(room.come, story.p)
    const want = story.leap && t < 1 ? 0 : step(t, 0.12, 0.5)
    open.current += (want - open.current) * (story.hold || story.calm ? 1 : 0.16)
    const e = open.current < 0.002 ? 0 : open.current
    const m = all.current
    m.visible = runs.current++ < 3 || e > 0 // shown (tiny) at the start so it is ready later
    if (!m.visible) return
    m.scale.setScalar(max(0.001, e * (1 + 0.12 * sin(e * PI))) * F.s)
    m.rotation.z = (1 - e) * -0.7 + (story.calm ? 0 : sin(story.time * 0.7) * 0.012)
  })
  return (
    <>
      <group ref={all} position={[0, F.y, 9]}>
        <Prop of={burst} />
        <Letters word={L.wide ? 'come' : 'come_p'} ink="blue" deep={0.6} position={[0, 0.2, 1]} scale={0.93} />
      </group>
    </>
  )
}
