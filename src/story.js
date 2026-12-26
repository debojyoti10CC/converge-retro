// One small shared clock. `want` follows the scrollbar, `p` eases after it.
export const story = {
  want: 0, p: 0, speed: 0, time: 0, mx: 0, my: 0,
  hold: false, // true while filming: nothing moves on its own
  calm: false, // true when the visitor asked for less motion
  clock: '18:30', // what the alarm clock shows
  opened: 0, // 0 to 1 as the first print comes into register
  leap: null, pose: null,
  corners: null, // asks the 3D world where the paper map's corners are on screen
  photo: false, // the opening photograph has loaded
  tv: false, // true while the television is in view
  zap: 0, // a burst of interference, fades by itself
}

const seen = new Set()
export const onFrame = (fn) => (seen.add(fn), () => seen.delete(fn))
export const tellFrame = () => seen.forEach((fn) => fn(story))

export const unit = () => (document.querySelector('.stage')?.clientHeight || window.innerHeight) * 0.8

export function goTo(p) {
  if (document.body.classList.contains('flat')) return
  if (p < 0.5 && story.p > 1) {
    // back to the television: cut to it and tune in again
    story.leap = null
    story.p = p
    story.opened = Math.min(story.opened, 0.16)
  } else if (!story.calm && Math.abs(p - story.p) > 0.6 && !(story.tv && p < 3)) {
    if (story.tv) story.zap = 1
    story.leap = { t: 0, length: Math.min(1.9, 1.15 + Math.abs(p - story.p) * 0.05) }
    story.p = p
  }
  story.want = p
  window.scrollTo({ top: p * unit(), behavior: 'auto' })
}
if (typeof window !== 'undefined') window.__story = story
