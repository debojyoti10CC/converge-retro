// Agentic AI: a wind-up tin robot.   Core and Cortex: a cassette, side A backend, side B AI.
// Showtimes: an alarm clock that follows the timetable.
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { LettersIn, Prop, onPhone, Room, sizeOf, step, useModel, useTick } from '../parts'

const { PI, sin, cos, min } = Math

// ---- tin robot --------------------------------------------------------------------
function torso(k) {
  k.box([3.1, 3.1, 2.0], 'red', [0, 0, 0], undefined, 0.2)
  k.box([2.6, 1.9, 0.14], 'paper', [0, 0.3, 1.0], undefined, 0.08)
  for (const s of [-1, 1]) for (const y of [-1.3, 1.3]) k.disc(0.09, 0.08, 'gold', [s * 1.3, y, 1.0], 12)
  // dials, lamps, a tape window
  k.disc(0.48, 0.16, 'ink', [-0.68, 0.62, 1.08], 32)
  k.disc(0.38, 0.2, 'gold', [-0.68, 0.62, 1.08], 32)
  k.at([-0.68, 0.62, 1.2], [0, 0, 0.6], () => k.box([0.07, 0.4, 0.05], 'ink', [0, 0.1, 0], undefined, 0))
  k.box([0.95, 0.8, 0.16], 'blue', [0.62, 0.65, 1.08], undefined, 0.05)
  k.text('AI', 0.5, 'gold', [0.62, 0.65, 1.17], undefined, { deep: 0.06 })
  ;['red', 'gold', 'sky', 'teal'].forEach((c, i) => k.disc(0.17, 0.24, c, [-0.84 + i * 0.56, -0.28, 1.08], 20))
  for (let i = 0; i < 4; i++) k.box([1.9, 0.09, 0.1], 'maroon', [0, -0.88 - i * 0.17, 1.0], undefined, 0)
  k.cyl(0.62, 0.34, 'gold', [0, 1.68, 0], undefined, 32)
  k.box([2.3, 0.34, 1.6], 'gold', [0, -1.68, 0], undefined, 0.08)
  for (const s of [-1, 1]) k.cyl(0.46, 0.36, 'gold', [s * 1.68, 0.95, 0], [0, 0, PI / 2], 28)
}
function head(k) {
  k.box([2.5, 1.9, 1.9], 'red', [0, 1.05, 0], undefined, 0.24)
  k.box([2.1, 0.86, 0.14], 'ink', [0, 1.3, 0.94], undefined, 0.14)
  for (const s of [-1, 1]) {
    k.disc(0.32, 0.18, 'gold', [s * 0.52, 1.3, 1.02], 32)
    k.disc(0.15, 0.24, 'ink', [s * 0.46, 1.26, 1.03], 20)
    k.disc(0.36, 0.3, 'gold', [s * 1.32, 1.05, 0], 28)
    k.cyl(0.36, 0.3, 'gold', [s * 1.34, 1.05, 0], [0, 0, PI / 2], 28)
    k.bar([s * 1.5, 1.05, 0], [s * 1.75, 2.1, 0], 0.09, 'ink')
    k.ball(0.17, 'red', [s * 1.75, 2.15, 0])
  }
  for (let i = 0; i < 6; i++) k.box([0.2, 0.3, 0.12], 'paper', [-0.62 + i * 0.25, 0.48, 0.95], undefined, 0)
  k.turn([[0, 0.55], [0.2, 0.5], [0.42, 0.16], [0.46, 0], [0, 0]].reverse(), 'gold', [0, 2.0, 0], undefined, 28)
}
function armPart(k) {
  k.ball(0.42, 'red', [0, 0, 0])
  for (let i = 0; i < 7; i++) k.ring(0.24, 0.12, i % 2 ? 'ink' : 'paper', [0, -0.45 - i * 0.24, 0], [PI / 2, 0, 0], 24)
  k.cyl(0.36, 0.55, 'gold', [0, -2.3, 0], undefined, 28)
  for (const s of [-1, 1]) k.cut((() => { const c = new THREE.Shape(); c.absarc(0, 0, 0.55, s > 0 ? -PI * 0.36 : PI * 0.64, s > 0 ? PI * 0.4 : PI * 1.36, false); c.absarc(0, 0, 0.27, s > 0 ? PI * 0.4 : PI * 1.36, s > 0 ? -PI * 0.36 : PI * 0.64, true); return c })(), 0.34, 'red', [s * 0.02, -3.0, 0], undefined, 0.02)
}
function leg(k) {
  k.box([0.86, 1.7, 0.95], 'paper', [0, -0.85, 0], undefined, 0.1)
  k.box([0.9, 0.18, 1.0], 'red', [0, -0.6, 0], undefined, 0.04)
  k.box([1.15, 0.6, 1.9], 'red', [0, -1.95, 0.35], undefined, 0.16)
  k.box([1.2, 0.16, 1.96], 'ink', [0, -2.2, 0.35], undefined, 0.05)
}
function windKey(k) {
  k.disc(0.16, 1.1, 'gold', [0, 0, 0], 20)
  for (const s of [-1, 1]) k.ring(0.42, 0.13, 'gold', [s * 0.52, 0, -0.5], undefined, 32)
}
// outlines for phones: left, right, bottom, top
const BOX = { agentic: [-3.5, 3.5, -4.1, 4.5], core: [-4.7, 4.7, -3.5, 3.5] }

export function Agentic({ L }) {
  const a = useModel(torso), b = useModel(head), c = useModel(armPart), d = useModel(leg), e = useModel(windKey)
  const all = useRef(), hd = useRef(), a1 = useRef(), a2 = useRef(), l1 = useRef(), l2 = useRef(), key = useRef()
  useTick('agentic', (t, s) => {
    const q = (s.calm ? 0 : s.time * 2.6) + t * 9, w = sin(q)
    all.current.rotation.set(0, -0.55 + t * 0.75, w * 0.035)
    all.current.position.y = Math.abs(w) * 0.09
    a1.current.rotation.x = -w * 0.55; a2.current.rotation.x = w * 0.55 - step(t, 0.55, 0.8) * 2.3
    l1.current.rotation.x = w * 0.34; l2.current.rotation.x = -w * 0.34
    hd.current.rotation.y = sin(q * 0.4) * 0.35
    key.current.rotation.z = q * 0.6
  })
  const P = onPhone(L, 'agentic', BOX.agentic, { sit: true })
  return (
    <Room id="agentic" L={L} look={{ a: 'sky', b: 'paper', c: 'sky', pattern: 'rays', amount: 9, spin: 0.012, centre: [-L.vw * 0.22, -0.4], tallCentre: P?.centre }}>
      <LettersIn word="agentic" ink="blue" {...(P ? P.letters : { x: L.vw * 0.225, top: L.top, width: min(7.9, L.vw * 0.4), tall: L.cap('agentic', 6.1 * L.trim) })} />
      <group name="art:agentic" position={P ? P.position : [-L.vw * 0.215, -0.35, 3.4]} rotation={[0.12, 0, 0]} scale={P ? P.scale : 0.94 * L.fit}>
        <group ref={all}>
          <Prop of={a} />
          <group ref={hd} position={[0, 1.75, 0]}><Prop of={b} /></group>
          <group ref={a1} position={[2.15, 0.95, 0]}><Prop of={c} rotation={[0, 0, 0.12]} /></group>
          <group ref={a2} position={[-2.15, 0.95, 0]}><Prop of={c} rotation={[0, 0, -0.12]} /></group>
          <group ref={l1} position={[0.68, -1.7, 0]}><Prop of={d} /></group>
          <group ref={l2} position={[-0.68, -1.7, 0]}><Prop of={d} /></group>
          <group ref={key} position={[0, 0.2, -1.5]}><Prop of={e} /></group>
        </group>
      </group>
    </Room>
  )
}

// ---- cassette ---------------------------------------------------------------------
const rounded = (w, h, r) => {
  const s = new THREE.Shape(), x = w / 2, y = h / 2
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2)
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5)
  return s
}
const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, PI * 2, true); return p }
function cassette(k) {
  const shell = rounded(8.4, 5.3, 0.34)
  shell.holes = [hole(-1.75, 0.15, 0.55), hole(1.75, 0.15, 0.55)]
  k.cut(shell, 0.9, 'paper', undefined, undefined, 0.07)
  for (const f of [1, -1]) {
    k.at([0, 0, 0], [0, f > 0 ? 0 : PI, 0], () => {
      const label = rounded(7.5, 3.5, 0.26)
      label.holes = [hole(-1.75, -0.3, 0.68), hole(1.75, -0.3, 0.68)]
      k.cut(label, 0.06, f > 0 ? 'blue' : 'maroon', [0, 0.45, 0.47], undefined, 0)
      // writing strip
      k.box([6.9, 0.92, 0.05], 'paper', [0, 1.62, 0.5], undefined, 0.02)
      k.text(f > 0 ? 'A' : 'B', 0.62, 'red', [-3.05, 1.62, 0.53])
      k.text(f > 0 ? 'BACKEND' : 'AI', 0.52, 'ink', [0.25, 1.62, 0.53], undefined, { gap: 0.12 })
      // stripes and window
      ;['red', 'orange', 'gold'].forEach((c, i) => k.box([7.5, 0.2, 0.05], c, [0, -0.7 - i * 0.2, 0.5], undefined, 0))
      const win = rounded(5.2, 1.36, 0.66)
      win.holes = [hole(-1.75, 0, 0.62), hole(1.75, 0, 0.62)]
      k.cut(win, 0.05, 'paper', [0, 0.15, 0.52], undefined, 0)
      k.box([1.5, 0.76, 0.05], 'ink', [0, 0.15, 0.55], undefined, 0)
      k.box([0.5, 0.76, 0.06], 'maroon', [-0.5, 0.15, 0.555], undefined, 0)
      k.box([0.3, 0.76, 0.06], 'maroon', [0.6, 0.15, 0.555], undefined, 0)
      // thick foot
      k.cut([[-2.9, -2.6], [2.9, -2.6], [2.55, -1.65], [-2.55, -1.65]], 0.2, 'paper', [0, 0, 0.5], undefined, 0.04)
      for (const x of [-1.7, 1.7]) k.disc(0.2, 0.06, 'ink', [x, -2.15, 0.6], 24)
      for (const x of [-0.7, 0.7]) k.box([0.26, 0.26, 0.06], 'ink', [x, -2.15, 0.6], undefined, 0)
      for (const [x, y] of [[-3.95, 2.4], [3.95, 2.4], [-3.95, -2.4], [3.95, -2.4], [0, -1.85]]) { k.disc(0.13, 0.05, 'gold', [x, y, y > -2 && x === 0 ? 0.61 : 0.46], 20); k.box([0.18, 0.04, 0.02], 'ink', [x, y, y > -2 && x === 0 ? 0.645 : 0.49], undefined, 0) }
    })
  }
}
function spool(k) {
  const s = new THREE.Shape(); s.absarc(0, 0, 0.53, 0, PI * 2, false); s.holes = [hole(0, 0, 0.38)]
  k.cut(s, 0.8, 'gold', undefined, undefined, 0)
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; k.box([0.2, 0.13, 0.8], 'gold', [cos(a) * 0.33, sin(a) * 0.33, 0], [0, 0, a], 0) }
}
export function Core({ L }) {
  const a = useModel(cassette), b = useModel(spool)
  const flip = useRef(), s1 = useRef(), s2 = useRef()
  useTick('core', (t, s) => {
    const q = (s.calm ? 0 : s.time * 1.4) + t * 6
    s1.current.rotation.z = q; s2.current.rotation.z = q
    flip.current.rotation.y = 0.42 - t * 0.3 + step(t, 0.52, 0.74) * PI
    flip.current.rotation.x = sin(s.time * 0.7) * (s.calm ? 0 : 0.03)
  })
  const P = onPhone(L, 'core', BOX.core)
  return (
    <Room id="core" L={L} look={{ a: 'orange', b: 'gold', pattern: 'rings', amount: 2.6, go: 0.12, centre: [L.vw * 0.21, 0], tallCentre: P?.centre }}>
      <LettersIn word="core" ink="maroon" {...(P ? P.letters : { x: -L.vw * 0.235, top: L.top, width: min(9.4, L.vw * 0.43), tall: L.cap('core', 5.7 * L.trim) })} />
      <group name="art:core" position={P ? P.position : [L.vw * 0.215, -0.1, 3.6]} rotation={[0.1, 0, 0.16]} scale={P ? P.scale : 0.93 * L.fit}>
        <group ref={flip}>
          <Prop of={a} />
          <group ref={s1} position={[-1.75, 0.15, 0]}><Prop of={b} /></group>
          <group ref={s2} position={[1.75, 0.15, 0]}><Prop of={b} /></group>
        </group>
      </group>
    </Room>
  )
}

// ---- alarm clock ------------------------------------------------------------------
function clock(k) {
  k.disc(2.6, 1.3, 'red', [0, 0, 0], 72)
  k.ring(2.55, 0.2, 'gold', [0, 0, 0.66], undefined, 72)
  k.disc(2.38, 0.1, 'paper', [0, 0, 0.66], 64)
  for (let i = 0; i < 60; i++) { const a = (i / 60) * PI * 2, big = i % 5 === 0; k.box([big ? 0.1 : 0.04, big ? 0.3 : 0.16, 0.03], 'ink', [sin(a) * 2.1, cos(a) * 2.1, 0.72], [0, 0, -a], 0) }
  ;[['12', 0], ['3', 3], ['6', 6], ['9', 9]].forEach(([n, h]) => { const a = (h / 12) * PI * 2; k.text(n, 0.56, 'blue', [sin(a) * 1.55, cos(a) * 1.55, 0.7], undefined, { deep: 0.04 }) })
  for (const s of [-1, 1]) {
    k.at([s * 1.5, 2.75, 0], [0, 0, -s * 0.5], () => { k.ball(0.95, 'gold', [0, 0, 0], [1, 0.8, 1], true); k.cyl(0.97, 0.1, 'maroon', [0, 0, 0], undefined, 36); k.ball(0.14, 'ink', [0, 0.78, 0]) })
    k.bar([s * 1.2, -2.1, 0], [s * 1.95, -3.2, 0], 0.3, 'gold')
    k.ball(0.26, 'ink', [s * 1.98, -3.2, 0])
  }
  k.tube([[-0.6, 2.5, -0.1], [-0.55, 3.7, -0.1], [0, 4.0, -0.1], [0.55, 3.7, -0.1], [0.6, 2.5, -0.1]], 0.12, 'ink', 40)
}
const hand = (l, w, ink) => (k) => k.cut([[-w, -0.35], [w, -0.35], [w * 0.7, l * 0.72], [w * 1.7, l * 0.72], [0, l], [-w * 1.7, l * 0.72], [-w * 0.7, l * 0.72]], 0.07, ink, undefined, undefined, 0)
export function Show({ L }) {
  const a = useModel(clock), h = useModel(hand(1.25, 0.1, 'ink')), m = useModel(hand(1.95, 0.07, 'ink'))
  const cap = useModel((k) => k.disc(0.17, 0.2, 'red', undefined, 24)), ham = useModel((k) => { k.bar([0, -0.6, 0], [0, 0.35, 0], 0.1, 'ink'); k.ball(0.2, 'red', [0, 0.42, 0]) })
  const hh = useRef(), mm = useRef(), bell = useRef(), all = useRef(), at = useRef(0), last = useRef(''), ring = useRef(0)
  useTick('show', (t, s) => {
    const [H, M] = s.clock.split(':').map(Number)
    let want = H + M / 60
    if (last.current && last.current !== s.clock) ring.current = s.time + 0.55
    last.current = s.clock
    // go the short way round the dial
    want += 12 * Math.round((at.current - want) / 12)
    at.current += (want - at.current) * (s.calm || s.hold ? 1 : 0.12)
    hh.current.rotation.z = (-at.current / 12) * PI * 2
    mm.current.rotation.z = -at.current * PI * 2
    const on = !s.calm && s.time < ring.current
    bell.current.rotation.z = on ? sin(s.time * 70) * 0.4 : 0
    all.current.rotation.z = -0.1 + (on ? sin(s.time * 60) * 0.015 : 0)
    all.current.rotation.y = 0.42 - t * 0.22
  })
  // phones: the title on the left, the clock on the right under the Register ticket
  const P = useMemo(() => {
    if (L.wide) return null
    const top = L.vh / 2 - L.px(18), floor = -L.vh / 2 + L.panel('show') + L.px(14), side = L.vw / 2 - L.px(18)
    const free = top - floor, { w, h } = sizeOf('show_p'), width = L.vw * 0.56, tall = Math.min((width * h) / w, free)
    const under = L.px(58), size = Math.min(L.vw * 0.3, (free - under) * 0.76), near = (L.dist - 3) / L.dist, s = (size / 5.8) * near
    const both = Math.max(tall, under + size / 0.76), drop = (free - both) * 0.45, mid = top - drop - both / 2
    const lx = -side + Math.min(width, (tall * w) / h) / 2
    return { letters: { word: 'show_p', x: lx, top: top - drop - (both - tall) / 2, width, tall }, position: [(side - size / 2) * near, (mid - under / 2) * near - 0.35 * s, 3], scale: s }
  }, [L])
  return (
    <Room id="show" L={L} look={{ a: 'blue', b: 'blue' }}>
      <LettersIn word="show" ink="gold" {...(P ? P.letters : { x: -L.vw * 0.3, top: L.top, width: min(7.4, L.vw * 0.32), tall: 4.4 * L.trim })} />
      <group name="art:show" position={P ? P.position : [-L.vw * 0.285, -2.62, 3.0]} rotation={[0.06, 0, 0]} scale={P ? P.scale : 0.72 * L.fit}>
        <group ref={all}>
          <Prop of={a} />
          <group ref={hh} position={[0, 0, 0.78]}><Prop of={h} /></group>
          <group ref={mm} position={[0, 0, 0.88]}><Prop of={m} /></group>
          <Prop of={cap} position={[0, 0, 0.92]} />
          <group ref={bell} position={[0, 2.9, 0]}><Prop of={ham} /></group>
        </group>
      </group>
    </Room>
  )
}
