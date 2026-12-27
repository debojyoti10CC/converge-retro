import { Component, useEffect, useRef, useState } from 'react'
import Copy from './ui/Copy'
import Nav from './ui/Nav'
import World from './world/World'
import { readPanels } from './layout'
import { END } from './plan'
import { onFrame, story, unit } from './story'

const canDraw = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }
// no 3D: show the same words as a plain page, and undo anything the 3D version had hidden
const flatten = () => {
  document.body.classList.add('flat')
  document.querySelectorAll('.cue, .cue [inert], .glue').forEach((el) => { el.inert = false })
  dispatchEvent(new Event('flat'))
}

class Safe extends Component {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch() { flatten() }
  render() { return this.state.broken ? null : this.props.children }
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [draw] = useState(canDraw)
  const curtain = useRef()

  useEffect(() => {
    if (!draw) return flatten()
    // lettering on the props is drawn with these fonts, so wait for them
    Promise.all(['60px Caprasimo', '600 40px "Jost Variable"'].map((f) => document.fonts.load(f))).finally(() => { readPanels(); setReady(true) })

    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    const setCalm = () => { story.calm = calm.matches }
    const scroll = () => { story.want = Math.min(END, Math.max(0, scrollY / unit())) }
    const move = (e) => { if (e.pointerType === 'mouse') { story.mx = (e.clientX / innerWidth) * 2 - 1; story.my = (e.clientY / innerHeight) * 2 - 1 } }
    // any scroll during a menu jump hands control straight back
    const take = () => { if (story.leap) story.leap = null }
    const size = () => { document.documentElement.style.setProperty('--track', `${END * unit()}px`); readPanels(); scroll() }
    setCalm(); size()
    story.p = story.want
    calm.addEventListener('change', setCalm)
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('wheel', take, { passive: true })
    addEventListener('touchmove', take, { passive: true })
    addEventListener('pointermove', move, { passive: true })
    addEventListener('resize', size)
    return () => {
      calm.removeEventListener('change', setCalm)
      removeEventListener('scroll', scroll); removeEventListener('wheel', take); removeEventListener('touchmove', take)
      removeEventListener('pointermove', move); removeEventListener('resize', size)
    }
  }, [draw])

  // Phones and busy laptops sometimes take the graphics chip away for a moment. three.js
  // picks up where it was if it comes back; if it does not, fall back to the plain page.
  useEffect(() => {
    let wait
    const lost = () => { clearTimeout(wait); wait = setTimeout(flatten, 5000) }
    const back = () => clearTimeout(wait)
    addEventListener('webglcontextlost', lost, true)
    addEventListener('webglcontextrestored', back, true)
    return () => { clearTimeout(wait); removeEventListener('webglcontextlost', lost, true); removeEventListener('webglcontextrestored', back, true) }
  }, [])

  // the first print: three inks slide together into one picture
  useEffect(() => {
    let frames = 0, last = 0
    return onFrame((s) => {
      if (s.hold) return
      if (frames < 3 && !s.photo && s.p < 1.7) return void (frames = Math.min(2, frames + 1)) // wait for the opening photograph
      if (++frames === 3) { last = s.time; curtain.current?.classList.add('up') }
      if (frames > 3) s.opened = s.calm ? 1 : Math.min(1, s.opened + Math.min(0.04, s.time - last) / 2.9)
      last = s.time
    })
  }, [])

  return (
    <>
      <div className="track" aria-hidden="true" />
      <div className="stage">
        <p className="plain">This is the plain version, because 3D is switched off in this browser right now. <button onClick={() => location.reload()}>Try the 3D version</button></p>
        {draw && ready && <Safe><World /></Safe>}
        <Copy />
      </div>
      <Nav />
      <div className="curtain" ref={curtain} aria-hidden="true"><i /><i /><i /></div>
    </>
  )
}
