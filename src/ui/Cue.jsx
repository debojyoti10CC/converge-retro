import { useEffect, useRef } from 'react'
import { onFrame } from '../story'
import { ROOMS, room } from '../plan'
import { INK } from '../world/inks'

const soft = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

// Copy that belongs to one poster. It arrives as the camera settles and leaves with it.
export default function Cue({ id, className = '', children, ...rest }) {
  const ref = useRef()
  const r = room[id]
  useEffect(() => {
    let shown = null
    const el = ref.current
    const last = r.i === ROOMS.length - 1
    return onFrame((s) => {
      const a = r.i === 0 ? 1 : r.glide ? soft((s.p - (r.in - r.go * 0.16)) / (r.go * 0.16)) : soft((s.p - (r.in - r.go * 0.3)) / (r.go * 0.3))
      const b = last ? 0 : soft((s.p - (r.out - 0.02)) / 0.24)
      const land = s.leap ? soft((s.leap.t - 0.62) / 0.34) : 1
      const first = r.i === 0 ? soft((s.opened - 0.8) / 0.2) : 1
      const v = a * (1 - b) * land * first
      const on = v > 0.004
      if (on !== shown) { shown = on; el.style.visibility = on ? 'visible' : 'hidden'; el.inert = !on }
      if (!on) return
      el.style.opacity = v
      el.style.transform = s.calm ? 'none' : `translate3d(0, ${((1 - a) * 34 - b * 34).toFixed(2)}px, 0)`
    })
  }, [])
  return <section ref={ref} id={id} className={`cue ${r.tone} ${className}`} style={{ '--wall': INK[r.wall] }} {...rest}>{children}</section>
}
