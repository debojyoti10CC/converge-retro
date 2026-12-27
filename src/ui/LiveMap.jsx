import { useEffect, useRef, useState } from 'react'
import { site } from '../content'
import { onFrame } from '../story'
import { layoutFor, useTurn } from '../layout'
import { ROOMS, paperMap, room } from '../plan'

const soft = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

// The CSS transform that lays a w by h rectangle exactly over four points on screen.
function layOver(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3
  const dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3
  const det = dx1 * dy2 - dx2 * dy1
  const g = (sx * dy2 - dx2 * sy) / det, i = (dx1 * sy - sx * dy1) / det
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + i * x3) / h, (y3 - y0 + i * y3) / h, 0, i / h, 0, 0, 1, 0, x0, y0, 0, 1]
  return `matrix3d(${m.map((v) => +v.toFixed(7)).join(',')})`
}

// The live Google map, glued to the paper map in the 3D scene: it tilts and moves with it.
// It loads only when somebody is getting close, and lets scrolling pass through until it
// is tapped, so nobody gets stuck zooming the map by accident.
export default function LiveMap() {
  const box = useRef()
  const [near, setNear] = useState(false)
  const [live, setLive] = useState(false)
  const turn = useTurn()
  useEffect(() => {
    const flat = document.body.classList.contains('flat')
    const plain = () => setNear(true)
    if (flat) plain()
    addEventListener('flat', plain)
    const r = room.ring, after = ROOMS[r.i + 1]
    let w = 0, h = 0
    const size = () => {
      const s = document.querySelector('.stage'), L = layoutFor(s.clientWidth, s.clientHeight), M = paperMap(L), px = s.clientHeight / L.vh
      w = Math.round((M.w - M.edge * 2) * px); h = Math.round((M.h - M.edge * 2) * px)
      box.current.style.width = w + 'px'; box.current.style.height = h + 'px'
    }
    if (!flat) { size(); addEventListener('resize', size) }
    const stop = onFrame((s) => {
      if (s.p > r.in - 5) setNear(true)
      const el = box.current
      const v = soft((s.p - (r.in - r.go * 0.7)) / (r.go * 0.4)) * (1 - soft((s.p - r.out - after.go * 0.12) / (after.go * 0.2))) * (s.leap ? soft((s.leap.t - 0.45) / 0.3) : 1)
      const at = v > 0.004 && s.corners?.()
      el.style.visibility = at ? 'visible' : 'hidden'
      el.inert = !at || v < 0.9
      if (!at) { setLive(false); return }
      el.style.opacity = v
      el.style.transform = layOver(w, h, at)
    })
    return () => { stop(); removeEventListener('resize', size); removeEventListener('flat', plain) }
  }, [turn])
  return (
    <div className="glue" ref={box}>
      {near && <iframe title={`Map: ${site.venue}, ${site.address}`} src={`https://maps.google.com/maps?cid=${site.mapId}&z=16&hl=en&output=embed`} referrerPolicy="no-referrer-when-downgrade" allowFullScreen />}
      <i aria-hidden="true" />
      {!live && <button onClick={() => setLive(true)}><span>Tap to move the map</span></button>}
    </div>
  )
}
