// One set of measurements for the 3D wall, the live map and the camera to share.
import { useSyncExternalStore } from 'react'
import { ROOMS, measure } from './plan'

let panels = {}, kept = null, turn = 0
const tell = new Set()

export function layoutFor(width, height) {
  if (!kept || kept.width !== width || kept.height !== height || kept.turn !== turn) kept = { width, height, turn, L: measure(width, height, panels) }
  return kept.L
}

// The text blocks have different heights on every screen: read them off the page.
export function readPanels() {
  const stage = document.querySelector('.stage')
  if (!stage) return
  const strip = document.createElement('i')
  strip.style.cssText = 'position:absolute;height:var(--safe,0px)'
  stage.append(strip)
  const next = { safe: strip.offsetHeight }
  strip.remove()
  for (const { id } of ROOMS) {
    const el = document.getElementById(id)
    if (el && !el.classList.contains('quiet')) next[id] = stage.clientHeight - el.offsetTop
  }
  if (JSON.stringify(next) === JSON.stringify(panels)) return
  panels = next
  turn++
  tell.forEach((fn) => fn())
}
const watch = (fn) => (tell.add(fn), () => tell.delete(fn))
export const useTurn = () => useSyncExternalStore(watch, () => turn)
