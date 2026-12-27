// The Games Carnival, Mindscape Mayhem, Got Talent, Creator
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { LettersIn, Prop, onPhone, Room, step, useModel, useTick } from '../parts'
import { build } from '../kit'

const { PI, sin, cos, min, max, floor, abs } = Math

// ---- carnival ---------------------------------------------------------------------
function bigTop(k, r, h, wall, a, b, n = 16) {
  const d = (PI * 2) / n
  for (const odd of [0, 1]) {
    let first = true
    for (let i = odd; i < n; i += 2) {
      const ink = odd ? b : a
      k.add(new THREE.CylinderGeometry(0.03, r * 0.62, h * 0.62, 4, 1, true, i * d, d), ink, [0, wall + h * 0.69, 0], undefined, !first)
      first = false
      k.add(new THREE.CylinderGeometry(r * 0.62, r * 1.08, h * 0.38, 4, 1, true, i * d, d), ink, [0, wall + h * 0.19, 0], undefined, true)
      k.add(new THREE.CylinderGeometry(r, r, wall, 4, 1, true, i * d, d), ink, [0, wall / 2, 0], undefined, true)
    }
  }
  for (let i = 0; i < n; i++) {
    const m = (i + 0.5) * d, w = r * 1.08 * d
    const s = new THREE.Shape()
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.absarc(0, -0.06 * r, w / 2, 0, -PI, true)
    k.cut(s, 0.04, i % 2 ? a : b, [sin(m) * r * 1.09, wall + 0.02, cos(m) * r * 1.09], [0, m, 0], 0)
  }
  k.cyl(0.05 * r, h * 0.4, 'ink', [0, wall + h * 1.15, 0], undefined, 8)
  k.cut([[0, 0], [0.5 * r, -0.13 * r], [0, -0.28 * r]], 0.04, a, [0.04, wall + h * 1.34, 0], undefined, 0)
}

function striker(k) {
  k.box([1.5, 7.6, 0.4], 'blue', [0, 3.9, 0], undefined, 0.1)
  k.box([1.15, 7.0, 0.14], 'paper', [0, 3.9, 0.2], undefined, 0.04)
  k.box([0.22, 7.0, 0.12], 'ink', [0, 3.9, 0.26], undefined, 0)
  for (let i = 0; i < 9; i++) k.box([0.34, 0.1, 0.06], i > 6 ? 'red' : 'ink', [0.36, 1.2 + i * 0.62, 0.28], undefined, 0)
  for (let i = 0; i < 9; i++) k.box([0.34, 0.1, 0.06], i > 6 ? 'red' : 'ink', [-0.36, 1.2 + i * 0.62, 0.28], undefined, 0)
  // crown with bulbs
  k.disc(1.15, 0.42, 'red', [0, 8.1, 0])
  k.disc(0.9, 0.5, 'gold', [0, 8.1, 0])
  for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; k.ball(0.1, 'paper', [cos(a) * 1.02, 8.1 + sin(a) * 1.02, 0.24]) }
  k.turn([[0, 0.5], [0.3, 0.44], [0.42, 0.1], [0.56, -0.12], [0, -0.12]].reverse(), 'paper', [0, 8.0, 0.36])
  k.ball(0.1, 'ink', [0, 7.84, 0.4])
  // base and pad
  k.box([2.7, 0.55, 2.8], 'red', [0, 0.26, 0.8], undefined, 0.1)
  k.cyl(0.62, 0.3, 'ink', [0, 0.66, 1.5], undefined, 32)
  k.cyl(0.5, 0.16, 'gold', [0, 0.86, 1.5], undefined, 32)
}
function mallet(k) {
  k.bar([0, 0, 0], [0, 3.6, 0], 0.17, 'paper')
  k.cyl(0.5, 1.4, 'red', [0, 3.7, 0], [0, 0, PI / 2], 32)
  for (const s of [-1, 1]) k.cyl(0.54, 0.16, 'gold', [s * 0.6, 3.7, 0], [0, 0, PI / 2], 32)
}
const balloon = (ink) => (k) => {
  k.turn([[0, 1.0], [0.36, 0.93], [0.68, 0.62], [0.78, 0.2], [0.66, -0.25], [0.34, -0.72], [0.07, -0.98], [0.12, -1.1], [0, -1.1]].reverse(), ink)
  k.tube([[0, -1.1, 0], [0.12, -1.8, 0], [-0.1, -2.5, 0], [0.05, -3.2, 0]], 0.025, 'ink', 20)
}
// outlines for phones: left, right, bottom, top
const BOX = { games: [-5.4, 6.2, -0.2, 9.3], mind: [-2.8, 2.8, -2.8, 2.8], talent: [-4.6, 4.3, -2.2, 7.5], creator: [-4.0, 4.9, -5.5, 4.5] }

export function Games({ L }) {
  const st = useModel(striker), ml = useModel(mallet), tent = useModel((k) => bigTop(k, 2.6, 2.3, 1.9, 'red', 'paper', 18))
  const puck = useModel((k) => k.box([0.7, 0.36, 0.34], 'red', undefined, undefined, 0.1))
  const b1 = useModel(balloon('red')), b2 = useModel(balloon('sky')), b3 = useModel(balloon('teal'))
  const pk = useRef(), hit = useRef(), air = useRef(), spin = useRef()
  useTick('games', (t, s) => {
    // swing the hammer as you scroll: down at .35, puck hits the bell at .6
    hit.current.rotation.z = -0.12 - step(t, 0.08, 0.28) * 0.42 + step(t, 0.29, 0.38) * 1.96 - step(t, 0.44, 0.7) * 1.4
    const up = step(t, 0.38, 0.6)
    pk.current.position.y = 1.0 + (1 - (1 - up) * (1 - up)) * 6.35 - step(t, 0.86, 1) * 1.2
    spin.current.rotation.y = s.calm ? 0.2 : s.time * 0.12
    air.current.children.forEach((b, i) => {
      b.position.y = ((s.calm ? 0 : s.time * 0.28) + i * 2.3 + t * 4) % 13 - 6.5
      b.rotation.z = sin(s.time * 0.8 + i * 2) * 0.1
    })
  })
  const P = onPhone(L, 'games', BOX.games, { sit: true })
  return (
    <Room id="games" L={L} look={{ a: 'gold', b: 'orange', c: 'gold', pattern: 'rays', amount: 11, spin: -0.02, centre: [L.vw * 0.22, -5], tallCentre: P?.centre }}>
      <LettersIn word="games" ink="red" {...(P ? P.letters : { x: L.vw * 0.215, top: L.top, width: min(10.4, L.vw * 0.47), tall: L.cap('games', 5.9 * L.trim) })} />
      <group ref={air} visible={!P} position={[-L.vw * 0.33, 0, 1.4]}>
        <Prop of={b1} position={[-1.6, 0, 0]} scale={0.8} /><Prop of={b2} position={[2.5, 0, 0.4]} scale={0.7} /><Prop of={b3} position={[-2.7, 0, 0.6]} scale={0.6} />
      </group>
      <group name="art:games" position={P ? P.position : [-L.vw * 0.245, -4.15, 3.2]} rotation={[0.16, 0.34, 0]} scale={P ? P.scale : 0.86 * L.fit}>
        <group position={[-2.1, 0, -1.6]} ref={spin}><Prop of={tent} /></group>
        <group position={[1.55, 0, 0.2]}>
          <Prop of={st} />
          <group ref={pk} position={[0, 1, 0.42]}><Prop of={puck} /></group>
          <group ref={hit} position={[3.0, 0.4, 1.7]}><Prop of={ml} scale={0.8} /></group>
        </group>
      </group>
    </Room>
  )
}

// ---- puzzle cube ------------------------------------------------------------------
const FACES = [['x', 1, 'red'], ['x', -1, 'orange'], ['y', 1, 'paper'], ['y', -1, 'gold'], ['z', 1, 'blue'], ['z', -1, 'teal']]
const MOVES = [['y', 1, 1], ['x', 1, -1], ['z', 1, 1], ['x', -1, 1], ['y', -1, -1], ['z', 0, 1], ['x', 1, 1], ['y', 1, -1]]
const axis = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) }

function useCube() {
  return useMemo(() => {
    const cubies = []
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      if (!x && !y && !z) continue
      const at = { x, y, z }
      const geo = build((k) => {
        k.box([1.16, 1.16, 1.16], 'ink', undefined, undefined, 0.13)
        for (const [a, s, ink] of FACES) {
          if (at[a] !== s) continue
          const size = [0.96, 0.96, 0.96], pos = [0, 0, 0], i = 'xyz'.indexOf(a)
          size[i] = 0.08; pos[i] = s * 0.58
          k.box(size, ink, pos, undefined, 0.035)
        }
      })
      cubies.push({ geo, home: new THREE.Matrix4().makeTranslation(x * 1.19, y * 1.19, z * 1.19) })
    }
    const turn = (m, [a, layer, dir], amount) => {
      const v = new THREE.Vector3().setFromMatrixPosition(m)
      if (Math.round(v[a] / 1.19) !== layer) return m.clone()
      return new THREE.Matrix4().makeRotationAxis(axis[a], (dir * amount * PI) / 2).multiply(m)
    }
    // walk back from solved, so scrolling forward solves it
    const states = [cubies.map((c) => c.home)]
    for (const mv of [...MOVES].reverse()) states.unshift(states[0].map((m) => turn(m, [mv[0], mv[1], -mv[2]], 1)))
    return { cubies, states, turn }
  }, [])
}
export function Mind({ L }) {
  const { cubies, states, turn } = useCube()
  const parts = useRef(), all = useRef(), small = useRef()
  useTick('mind', (t, s) => {
    const q = step(t, 0.02, 0.84) * MOVES.length, i = min(MOVES.length - 1, floor(q)), f = q - i
    const e = f * f * (3 - 2 * f)
    parts.current.children.forEach((m, j) => m.matrix.copy(turn(states[i][j], MOVES[i], e)))
    all.current.rotation.set(0.52 + t * 0.12, -0.75 + t * 1.0, 0.1)
    all.current.position.y = s.calm ? 0 : sin(s.time * 0.9) * 0.1
  })
  const P = onPhone(L, 'mind', BOX.mind)
  return (
    <Room id="mind" L={L} look={{ a: 'paper', b: 'pink', pattern: 'check', amount: 3.4, centre: [0.4, 0.2] }}>
      <LettersIn word="mind" ink="blue" {...(P ? P.letters : { x: -L.vw * 0.225, top: L.top, width: min(10.4, L.vw * 0.46), tall: L.cap('mind', 5.7 * L.trim) })} />
      <group name="art:mind" position={P ? P.position : [L.vw * 0.225, 0.0, 3.6]} scale={P ? P.scale : 1.24 * L.fit}>
        <group ref={all}>
          <group ref={parts}>{cubies.map((c, i) => <Prop key={i} of={c.geo} matrixAutoUpdate={false} />)}</group>
        </group>
      </group>
    </Room>
  )
}

// ---- record player ----------------------------------------------------------------
function deck(k) {
  k.box([6.6, 1.5, 5.2], 'blue', [0, 0, 0], undefined, 0.34)
  k.box([6.7, 0.2, 5.3], 'gold', [0, 0.36, 0], undefined, 0.1)
  k.box([6.1, 0.14, 4.7], 'paper', [0, 0.76, 0], undefined, 0.06)
  k.disc(0.0001, 0.0001, 'ink')
  for (const x of [-2.2, 2.2]) { k.box([0.6, 0.5, 0.16], 'gold', [x, 0.3, 2.62], undefined, 0.05); k.box([0.3, 0.6, 0.12], 'paper', [x, 0.36, 2.72], undefined, 0.04) }
  k.tube([[-1.1, -0.1, 2.6], [-1.05, -0.35, 3.05], [0, -0.45, 3.2], [1.05, -0.35, 3.05], [1.1, -0.1, 2.6]], 0.14, 'gold', 40)
  k.cyl(0.3, 0.24, 'red', [2.55, 0.94, 0.7], undefined, 28)
  k.cyl(0.3, 0.24, 'red', [2.55, 0.94, 1.5], undefined, 28)
  k.cyl(0.42, 0.34, 'ink', [2.4, 0.98, -1.6], undefined, 28)
}
function lid(k) {
  k.box([6.6, 0.8, 5.2], 'blue', [0, 0.1, 2.6], undefined, 0.3)
  k.box([6.0, 0.1, 4.6], 'red', [0, -0.3, 2.6], undefined, 0.04)
  const stripes = ['gold', 'orange', 'paper']
  stripes.forEach((c, i) => {
    const s = new THREE.Shape(); s.absarc(0, 0, 2.0 - i * 0.42, 0, PI, false); s.absarc(0, 0, 1.6 - i * 0.42, PI, 0, true)
    k.cut(s, 0.07, c, [0, -0.37, 1.55], [PI / 2, 0, 0], 0)
  })
}
function disc(k) {
  k.cyl(2.15, 0.09, 'ink', [0, 0, 0], undefined, 72)
  for (const r of [2.0, 1.72, 1.44, 1.16]) k.ring(r, 0.03, 'maroon', [0, 0.05, 0], [PI / 2, 0, 0], 72)
  k.cyl(0.82, 0.1, 'red', [0, 0.02, 0], undefined, 40)
  k.cut((() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.8, 0, PI, false); return s })(), 0.04, 'gold', [0, 0.08, 0], [PI / 2, 0, 0], 0)
  k.cyl(0.07, 0.36, 'paper', [0, 0.14, 0], undefined, 12)
}
function arm(k) {
  k.cyl(0.2, 0.5, 'paper', [0, 0.15, 0], undefined, 24)
  k.bar([0, 0.36, -0.6], [0, 0.36, 2.35], 0.15, 'paper')
  k.cyl(0.24, 0.42, 'red', [0, 0.36, -0.66], [PI / 2, 0, 0], 20)
  k.at([0, 0.34, 2.3], [0, -0.38, 0], () => k.box([0.32, 0.24, 0.85], 'ink', [0, 0, 0.36], undefined, 0.06))
}
export function Talent({ L }) {
  const a = useModel(deck), b = useModel(lid), c = useModel(disc), d = useModel(arm)
  const top = useRef(), plate = useRef(), needle = useRef(), all = useRef()
  useTick('talent', (t, s) => {
    top.current.rotation.x = -0.04 - step(t, 0, 0.42) * 1.85
    needle.current.rotation.y = 0.12 - step(t, 0.42, 0.62) * 0.62
    plate.current.rotation.y = -(s.calm ? 0 : s.time * 1.6) - t * 5
    all.current.rotation.y = 0.55 - t * 0.35
  })
  const P = onPhone(L, 'talent', BOX.talent, { sit: true })
  return (
    <Room id="talent" L={L} look={{ a: 'maroon', b: 'orange', c: 'paper', pattern: 'stripes', amount: 0.62, centre: P ? [L.vw * 0.2, P.mid + 2] : [-L.vw * 0.085, 1.5] }}>
      <LettersIn word="talent" ink="paper" {...(P ? P.letters : { x: L.vw * 0.235, top: L.top, width: min(8.0, L.vw * 0.4), tall: L.cap('talent', 6.6 * L.trim) })} />
      <group name="art:talent" position={P ? P.position : [-L.vw * 0.235, -1.75, 3.4]} rotation={[0.52, 0, 0]} scale={P ? P.scale : 0.86 * L.fit}>
        <group ref={all}>
          <Prop of={a} />
          <group ref={top} position={[0, 0.85, -2.5]}><Prop of={b} /></group>
          <group ref={plate} position={[-0.75, 0.9, 0.1]}><Prop of={c} /></group>
          <group ref={needle} position={[2.4, 1.1, -1.6]}><Prop of={d} /></group>
        </group>
      </group>
    </Room>
  )
}

// ---- movie camera -----------------------------------------------------------------
function cine(k) {
  k.box([4.4, 2.7, 1.7], 'ink', [0, 0, 0], undefined, 0.22)
  k.box([3.7, 2.0, 0.14], 'teal', [0, -0.05, 0.86], undefined, 0.12)
  k.box([3.9, 0.24, 1.8], 'gold', [0, 1.05, 0], undefined, 0.06)
  for (const [i, c] of ['paper', 'gold', 'red'].entries()) k.box([3.7, 0.13, 0.06], c, [0, -0.5 - i * 0.17, 0.92], undefined, 0)
  k.disc(0.5, 0.2, 'gold', [1.15, 0.2, 0.95], 36)
  // lens
  k.at([-2.2, -0.1, 0], [0, 0, PI / 2], () => {
    k.cyl(0.95, 0.5, 'gold', [0, 0.2, 0])
    k.cyl(0.78, 0.9, 'ink', [0, 0.8, 0])
    k.cyl(0.8, 0.14, 'paper', [0, 0.9, 0])
    k.cyl(0.8, 0.5, 'ink', [0, 1.4, 0], undefined, 40, 1.05)
    k.cyl(0.8, 0.06, 'sky', [0, 1.66, 0])
  })
  // viewfinder
  k.box([2.0, 0.42, 0.42], 'gold', [1.5, 1.45, 0.55], undefined, 0.1)
  k.cyl(0.3, 0.4, 'ink', [2.6, 1.45, 0.55], [0, 0, PI / 2], 24, 0.36)
  // tripod
  k.cyl(0.8, 0.3, 'gold', [0, -1.5, 0], undefined, 32)
  k.cyl(0.35, 0.5, 'ink', [0, -1.85, 0], undefined, 24)
  for (const [x, z] of [[-1.9, 1.1], [1.9, 1.1], [0, -2]]) { k.bar([0, -1.9, 0], [x, -5.2, z], 0.24, 'paper'); k.bar([x * 0.72, -4.3, z * 0.72], [x * 1.08, -5.5, z * 1.08], 0.18, 'red') }
}
const reel = (r, ink) => (k) => {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, PI * 2, false)
  for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + 0.3; const h = new THREE.Path(); h.absarc(cos(a) * r * 0.58, sin(a) * r * 0.58, r * 0.25, 0, PI * 2, true); s.holes.push(h) }
  for (const z of [-0.36, 0.36]) k.cut(s, 0.12, ink, [0, 0, z], undefined, 0.02)
  k.disc(r * 0.82, 0.5, 'maroon', [0, 0, 0])
  k.disc(r * 0.2, 0.95, 'gold', [0, 0, 0], 24)
}
function crank(k) { k.disc(0.2, 0.3, 'ink'); k.bar([0, 0, 0.1], [0, 1.05, 0.1], 0.16, 'paper'); k.disc(0.2, 0.6, 'red', [0, 1.05, 0.4], 20) }
function strip(k) {
  // a ribbon of film with sprocket holes
  const pts = [[1.9, 2.4], [3.3, 3.1], [4.6, 1.9], [3.9, -0.1], [4.9, -1.9], [3.5, -3.4], [1.2, -3.2], [-0.8, -4.0], [-2.6, -3.3]].map(([x, y]) => new THREE.Vector3(x, y, 0))
  const c = new THREE.CatmullRomCurve3(pts), N = 66, half = 0.62
  const quad = (u0, u1, z0, z1, lift, ink, join) => {
    const a = c.getPoint(u0), b = c.getPoint(u1), ta = c.getTangent(u0), tb = c.getTangent(u1)
    const na = [-ta.y * lift, ta.x * lift], nb = [-tb.y * lift, tb.x * lift]
    const g = new THREE.BufferGeometry()
    const A = [a.x + na[0], a.y + na[1]], B = [b.x + nb[0], b.y + nb[1]]
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...A, z0, ...B, z0, ...B, z1, ...A, z0, ...B, z1, ...A, z1]), 3))
    g.computeVertexNormals()
    k.add(g, ink, undefined, undefined, join)
  }
  for (let i = 0; i < N; i++) quad(i / N, (i + 1) / N, -half, half, 0, 'ink', i > 0)
  for (let i = 0; i < 40; i++) for (const z of [-0.5, 0.42]) for (const l of [0.02, -0.02]) quad((i + 0.3) / 40, (i + 0.65) / 40, z, z + 0.08, l, 'paper', true)
  for (let i = 0; i < 20; i++) for (const l of [0.02, -0.02]) quad((i + 0.1) / 20, (i + 0.9) / 20, -0.34, 0.34, l, i % 2 ? 'gold' : 'sky', false)
}
export function Creator({ L }) {
  const a = useModel(cine), r1 = useModel(reel(1.55, 'red')), r2 = useModel(reel(1.2, 'red')), c = useModel(crank), f = useModel(strip)
  const s1 = useRef(), s2 = useRef(), cr = useRef(), all = useRef()
  useTick('creator', (t, s) => {
    const q = (s.calm ? 0 : s.time * 0.9) + t * 6
    s1.current.rotation.z = -q; s2.current.rotation.z = -q * 1.3; cr.current.rotation.z = -q * 1.5
    all.current.rotation.y = 0.66 - t * 0.5
  })
  const P = onPhone(L, 'creator', BOX.creator, { sit: true })
  return (
    <Room id="creator" L={L} look={{ a: 'red', b: 'gold', pattern: 'sun', amount: 4.3, centre: [L.vw * 0.21, 0.7], tallCentre: P?.centre }}>
      <LettersIn word="creator" ink="paper" {...(P ? P.letters : { x: -L.vw * 0.235, top: L.top, width: min(9.8, L.vw * 0.43), tall: L.cap('creator', 5.8 * L.trim) })} />
      <group name="art:creator" position={P ? P.position : [L.vw * 0.2, -0.05, 3.4]} rotation={[0.14, 0, 0.02]} scale={P ? P.scale : 0.86 * L.fit}>
        <group ref={all}>
          <Prop of={a} />
          <group ref={s1} position={[-0.95, 2.85, 0]}><Prop of={r1} /></group>
          <group ref={s2} position={[1.6, 2.65, 0]}><Prop of={r2} /></group>
          <group ref={cr} position={[1.15, 0.2, 1.05]}><Prop of={c} /></group>
          <Prop of={f} position={[0, 0, -0.1]} />
        </group>
      </group>
    </Room>
  )
}
