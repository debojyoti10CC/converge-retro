// Ideasprint: an adding machine that prints the timetable.
// Codesprint: a home computer typing.   Tech Talk: a stage microphone.
import { useRef } from 'react'
import * as THREE from 'three'
import { LettersIn, Prop, onPhone, Room, Sheet, step, useModel, useSheet, useTick } from '../parts'
import { events } from '../../content'
import { INK } from '../inks'

const { PI, sin, cos, min, max, floor } = Math

// ---- adding machine ---------------------------------------------------------------
const SLOPE = Math.atan2(1.75, 3.1)
function adder(k) {
  const side = [[2.75, 0], [2.75, 0.8], [-0.35, 2.55], [-0.75, 3.35], [-2.3, 3.35], [-2.6, 2.6], [-2.6, 0]]
  k.cut(side, 5.6, 'red', [0, 0, 0], [0, -PI / 2, 0], 0.16)
  k.box([6.1, 0.35, 5.7], 'maroon', [0, 0.02, 0.05], undefined, 0.12)
  for (const s of [-1, 1]) k.cut([[2.5, 0.5], [2.5, 0.86], [-0.42, 2.5], [-0.8, 3.2], [-2.2, 3.2], [-2.4, 2.6], [-2.4, 0.5]], 0.1, 'gold', [s * 2.86, 0, 0], [0, -PI / 2, 0], 0.02)
  k.at([0, 1.72, 1.24], [SLOPE, 0, 0], () => {
    k.box([4.9, 0.12, 3.0], 'maroon', [0, 0.1, 0], undefined, 0.05)
    const key = (x, z, ink, label, w = 0) => {
      k.cyl(0.13, 0.4, 'ink', [x, 0.3, z], undefined, 14)
      if (w) k.box([0.66 + w, 0.26, 0.62], ink, [x, 0.56, z], undefined, 0.12)
      else k.turn([[0, 0.12], [0.25, 0.1], [0.34, 0.16], [0.36, 0], [0.34, -0.12], [0, -0.12]].reverse(), ink, [x, 0.58, z], undefined, 28)
      k.text(label, 0.3, ink === 'paper' ? 'ink' : 'paper', [x, w ? 0.69 : 0.7, z], [-PI / 2, 0, 0])
    }
    ;['7', '8', '9', '4', '5', '6', '1', '2', '3'].forEach((n, i) => key(-1.75 + (i % 3) * 0.86, -1.02 + floor(i / 3) * 0.72, 'paper', n))
    key(-1.32, 1.12, 'paper', '0', 0.86)
    key(-0.03, 1.12, 'gold', '+')
    k.box([0.92, 0.5, 2.6], 'blue', [1.65, 0.42, 0.05], undefined, 0.2)
    k.text('=', 0.5, 'paper', [1.65, 0.67, 0.05], [-PI / 2, 0, 0])
    k.box([0.5, 0.3, 0.5], 'gold', [0.8, 0.35, -0.95], undefined, 0.1)
    k.box([0.5, 0.3, 0.5], 'sky', [0.8, 0.35, -0.2], undefined, 0.1)
  })
  // number window
  k.at([0, 2.95, 0.58 - 0.98], [0.46, 0, 0], () => {
    k.box([4.2, 0.62, 0.2], 'gold', [-0.2, 0, 0.0], undefined, 0.06)
    ;'06032026'.split('').forEach((c, i) => {
      k.box([0.44, 0.44, 0.1], 'paper', [-1.95 + i * 0.5, 0, 0.09], undefined, 0.02)
      k.text(c, 0.28, 'ink', [-1.95 + i * 0.5, 0, 0.14])
    })
  })
  // paper roll and its arms
  k.cyl(0.62, 3.1, 'paper', [-0.2, 4.0, -1.95], [0, 0, PI / 2])
  k.cyl(0.2, 3.5, 'ink', [-0.2, 4.0, -1.95], [0, 0, PI / 2], 20)
  for (const s of [-1, 1]) k.bar([-0.2 + s * 1.72, 3.2, -1.6], [-0.2 + s * 1.72, 4.1, -1.95], 0.16, 'ink')
  k.box([3.5, 0.24, 0.5], 'ink', [-0.2, 3.42, -1.1], undefined, 0.08)
}
function lever(k) {
  k.disc(0.55, 0.3, 'gold')
  k.disc(0.24, 0.42, 'ink')
  k.bar([0, 0, 0.12], [0, 2.3, 0.3], 0.24, 'paper')
  k.at([0, 2.4, 0.75], [PI / 2, 0, 0], () => k.turn([[0, 0.55], [0.2, 0.5], [0.27, 0.2], [0.2, -0.35], [0, -0.4]].reverse(), 'ink'))
}

// outlines for phones: left, right, bottom, top
const BOX = { idea: [-4.1, 4.4, -1.1, 9.1], code: [-3.9, 5.1, -1.4, 6.4], talk: [-2.3, 2.3, -5.0, 4.0] }

export function Idea({ L }) {
  const body = useModel(adder), arm = useModel(lever)
  const turn = useRef(), pull = useRef(), roll = useRef()
  const e = events.idea
  const paper = useSheet(620, 1000, (g, w, h) => {
    g.fillStyle = '#fbf1d8'; g.fillRect(0, 0, w, h)
    g.fillStyle = INK.ink; g.textBaseline = 'alphabetic'
    const line = (l, r, y, big) => {
      g.font = `600 ${big ? 60 : 42}px "Jost Variable"`
      g.textAlign = 'left'; g.fillText(l, 50, y)
      g.textAlign = 'right'; g.fillText(r, w - 50, y)
    }
    g.textAlign = 'center'; g.font = '66px Caprasimo'; g.fillText('Ideasprint', w / 2, 120)
    g.fillRect(50, 160, w - 100, 5)
    line('Opens', '5 March', 250); line('', '12:00 PM', 304)
    line('Closes', '6 March', 400); line('', '8:30 PM', 454)
    line('Finals', '7 March', 550); line('', '4:30 PM', 604)
    g.fillRect(50, 650, w - 100, 5); g.fillRect(50, 664, w - 100, 5)
    g.fillStyle = INK.red; line('= 1 big idea', '', 752, true)
  })
  useTick('idea', (t, s) => {
    const out = 0.25 + 0.75 * step(t, 0.18, 0.72)
    paper.material.uniforms.uCrop.value = out
    roll.current.position.y = 3.5 + 5.3 * (out - 0.5)
    const crank = t < 0.8 ? Math.pow(sin(PI * min(1, max(0, (t * 5) % 1.25))), 2) : 0
    pull.current.rotation.x = 0.25 + crank * 0.95
    turn.current.rotation.y = -0.62 + t * 0.34
    turn.current.position.y = sin(s.time * 0.9) * (s.calm ? 0 : 0.06)
  })
  const P = onPhone(L, 'idea', BOX.idea, { sit: true })
  return (
    <Room id="idea" L={L} look={{ a: 'blue', b: 'red', pattern: 'sun', amount: 4.6, centre: [L.vw * 0.24, 0.4], tallCentre: P?.centre }}>
      <LettersIn word="idea" ink="gold" {...(P ? P.letters : { x: -L.vw * 0.235, top: L.top, width: min(9.6, L.vw * 0.43), tall: L.cap('idea', 5.7 * L.trim) })} />
      <group name="art:idea" position={P ? P.position : [L.vw * 0.205, -3.35, 3.2]} rotation={[0.3, 0, 0.03]} scale={P ? P.scale : 0.86 * L.fit}>
        <group ref={turn}>
          <Prop of={body} />
          <group ref={pull} position={[3.25, 1.75, -1.1]} rotation={[0, 0, 0]}><group rotation={[0, PI / 2, 0]}><Prop of={arm} /></group></group>
          <group ref={roll} position={[-0.2, 5, -0.95]}><Sheet sheet={paper} w={3.0} h={5.3} bend={-0.75} seg={16} /></group>
        </group>
      </group>
    </Room>
  )
}

// ---- home computer ----------------------------------------------------------------
function computer(k) {
  // case
  k.box([6.4, 1.15, 4.4], 'paper', [0, 0.6, 0], undefined, 0.18)
  k.box([6.0, 0.12, 0.1], 'ink', [0, 0.2, 2.2], undefined, 0)
  for (const x of [0.7, 2.05]) {
    k.box([1.2, 0.52, 0.1], 'gold', [x, 0.66, 2.2], undefined, 0.03)
    k.box([0.95, 0.09, 0.1], 'ink', [x, 0.7, 2.26], undefined, 0)
  }
  k.box([1.7, 0.4, 0.1], 'red', [-2.0, 0.66, 2.2], undefined, 0.04)
  k.text('CONVERGE', 0.2, 'paper', [-2.0, 0.66, 2.26])
  // monitor
  k.box([2.6, 0.4, 2.4], 'ink', [0, 1.35, -0.1], undefined, 0.1)
  k.box([5.7, 4.5, 3.2], 'paper', [0, 3.75, 0], undefined, 0.42)
  k.box([4.6, 3.6, 1.6], 'paper', [0, 3.75, -2.1], undefined, 0.3)
  k.box([4.95, 3.5, 0.3], 'ink', [0, 3.98, 1.52], undefined, 0.3)
  k.disc(0.2, 0.3, 'red', [2.2, 1.86, 1.62], 24)
  k.disc(0.2, 0.3, 'sky', [1.65, 1.86, 1.62], 24)
  for (let i = 0; i < 5; i++) k.box([0.1, 0.28, 0.1], 'ink', [-2.3 + i * 0.22, 1.86, 1.6], undefined, 0)
  // aerial of cables behind
  k.tube([[2.6, 0.5, -2.2], [3.8, 0.4, -1.4], [4.1, 0.25, 0.8], [3.4, 0.2, 2.4], [2.7, 0.3, 3.2]], 0.09, 'ink')
}
function keyboard(k) {
  k.cut([[-1.1, 0], [1.15, 0], [1.15, 0.26], [-1.1, 0.72]], 6.6, 'paper', [0, 0, 0], [0, -PI / 2, 0], 0.07)
  k.at([0, 0.56, 0], [Math.atan2(0.46, 2.25), 0, 0], () => {
    const inks = ['ink', 'ink', 'ink', 'ink']
    for (let r = 0; r < 4; r++) {
      const n = 13 - (r === 3 ? 1 : 0)
      for (let c = 0; c < n; c++) {
        const edge = c === 0 || c === n - 1
        k.box([0.36, 0.2, 0.36], edge ? (r % 2 ? 'red' : 'gold') : inks[r], [-2.78 + c * 0.46 + r * 0.06, 0.1, -0.78 + r * 0.45], undefined, 0.05)
      }
    }
    k.box([3.1, 0.2, 0.34], 'paper', [-0.1, 0.1, 1.0], undefined, 0.06)
  })
}
const CODE = ['CONVERGE 2026', '', '> run codesprint', '  7 March', '  opens  8:00 PM', '  closes 10:00 PM', '', '> ready']
const CODE_LENGTH = CODE.join('\n').length

export function Code({ L }) {
  const pc = useModel(computer), keys = useModel(keyboard)
  const turn = useRef(), bob = useRef(), shown = useRef('')
  const screen = useSheet(720, 500, (g, w, h, n = 0, on = true) => {
    g.fillStyle = '#10205f'; g.fillRect(0, 0, w, h)
    g.fillStyle = INK.gold; g.font = '700 42px "Courier New", monospace'; g.textBaseline = 'top'
    const text = CODE.join('\n').slice(0, n).split('\n')
    text.forEach((l, i) => g.fillText(l, 44, 44 + i * 52))
    if (on) g.fillRect(44 + g.measureText(text[text.length - 1]).width + 6, 42 + (text.length - 1) * 52, 24, 40)
  })
  useTick('code', (t, s) => {
    const n = floor(step(t, 0.05, 0.75) * CODE_LENGTH), on = s.calm || s.time % 1 < 0.6
    if (shown.current !== n + '' + on) { shown.current = n + '' + on; screen.redraw(n, on) }
    turn.current.rotation.y = 0.55 - t * 0.38
    bob.current.position.y = s.calm ? 0 : sin(s.time * 0.8) * 0.05
  })
  const P = onPhone(L, 'code', BOX.code, { sit: true })
  return (
    <Room id="code" L={L} look={{ a: 'red', b: 'red' }}>
      <LettersIn word="code" ink="blue" {...(P ? P.letters : { x: L.vw * 0.225, top: L.top, width: min(9.8, L.vw * 0.44), tall: L.cap('code', 5.9 * L.trim) })} />
      <group name="art:code" position={P ? P.position : [-L.vw * 0.225, -2.85, 3.0]} rotation={[0.24, 0, -0.03]} scale={P ? P.scale : 0.86 * L.fit}>
        <group ref={turn}>
          <group ref={bob}>
            <Prop of={pc} />
            <Sheet sheet={screen} w={4.35} h={2.95} position={[0, 3.98, 1.69]} />
          </group>
          <Prop of={keys} position={[-0.2, -0.05, 4.0]} />
        </group>
      </group>
    </Room>
  )
}

// ---- microphone -------------------------------------------------------------------
function micHead(k) {
  const H = 2.25
  k.at([0, 0, 0], [0, 0, 0], () => {
    const g = new THREE.CapsuleGeometry(1.32, 1.7, 12, 40)
    g.scale(1, 1, 0.78); g.computeVertexNormals()
    k.add(g, 'ink')
    // ribs hug the capsule
    for (let i = -5; i <= 5; i++) {
      if (i === 0) continue
      const y = i * 0.37, over = max(0, Math.abs(y) - 0.85)
      const r = Math.sqrt(max(0.05, 1.32 * 1.32 - over * over)) + 0.1
      const t = new THREE.TorusGeometry(r, 0.115, 10, 56)
      t.rotateX(PI / 2); t.scale(1, 1, 0.8); t.computeVertexNormals()
      k.add(t, 'paper', [0, y, 0])
    }
    const band = new THREE.TorusGeometry(1.44, 0.2, 14, 60)
    band.rotateX(PI / 2); band.scale(1, 1.25, 0.82); band.computeVertexNormals()
    k.add(band, 'red', [0, 0, 0])
    // the spine over the top
    for (const x of [-0.34, 0, 0.34]) {
      const pts = []
      for (let i = 0; i <= 26; i++) {
        const a = -0.2 + (PI + 0.4) * (i / 26), cy = sin(a) > 0 ? 0.85 : 0.85
        pts.push([x, cy * (a > 0 && a < PI ? 1 : 1) + sin(a) * 1.46, cos(a) * 1.16])
      }
      k.tube([[x, -1.9, 0.78], [x, -1.2, 1.16], [x, 0, 1.2], ...pts.filter((_, i) => i > 1 && i < 25), [x, 0, -1.2], [x, -1.2, -1.16]], 0.1, 'gold', 90)
    }
    k.box([1.5, 0.62, 0.16], 'blue', [0, 0.02, 1.28], undefined, 0.07)
    k.text('ON AIR', 0.26, 'paper', [0, 0.02, 1.36])
    k.cyl(0.7, 0.5, 'gold', [0, -H - 0.1, 0], undefined, 32, 0.95)
  })
}
function micStand(k) {
  k.ball(0.42, 'red', [0, 0, 0])
  k.bar([0, 0, 0], [0, -3.5, 0], 0.3, 'paper')
  k.cyl(0.3, 0.5, 'ink', [0, -1.3, 0], undefined, 24)
  k.turn([[0, 0.55], [0.34, 0.5], [0.5, 0.25], [1.7, 0.1], [1.9, -0.1], [1.9, -0.3], [0, -0.3]].reverse(), 'red', [0, -3.62, 0])
}
export function Talk({ L }) {
  const head = useModel(micHead), stand = useModel(micStand)
  const swing = useRef(), all = useRef()
  useTick('talk', (t, s) => {
    swing.current.rotation.z = 0.16 + (s.calm ? 0 : sin(s.time * 1.1) * 0.05) - t * 0.2
    all.current.rotation.y = -0.5 + t * 0.8
  })
  const P = onPhone(L, 'talk', BOX.talk, { sit: true })
  return (
    <Room id="talk" L={L} look={{ a: 'sky', b: 'paper', pattern: 'rings', amount: 2.1, go: 0.22, centre: [L.vw * 0.21, 1.1], tallCentre: P?.centre }}>
      <LettersIn word="talk" ink="red" {...(P ? P.letters : { x: -L.vw * 0.235, top: L.top, width: min(8.7, L.vw * 0.44), tall: L.cap('talk', 5.9 * L.trim) })} />
      <group name="art:talk" position={P ? P.position : [L.vw * 0.21, -0.35, 3.2]} rotation={[0.1, 0, 0.05]} scale={P ? P.scale : 1.06 * L.fit}>
        <group ref={all}>
          <Prop of={stand} position={[0, -1.1, 0]} />
          <group ref={swing} position={[0, -1.1, 0]}><Prop of={head} position={[0, 2.6, 0]} /></group>
        </group>
      </group>
    </Room>
  )
}
