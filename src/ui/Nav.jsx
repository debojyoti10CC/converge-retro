import { useEffect, useState } from 'react'
import { events, site } from '../content'
import { goTo, onFrame } from '../story'
import { ROOMS, room, roomAt } from '../plan'
import { INK } from '../world/inks'
import { Ticket } from './Copy'

const NAMES = { hero: 'CONVERGE', show: 'Showtimes', crew: 'The crew', flash: 'Flashback 2k25', ring: 'Find us' }
const nameOf = (id) => events[id]?.name || NAMES[id]
const rest = (id) => room[id].in + ({ hero: 0.25, show: 0.05, crew: 0.22, flash: 0.5, ring: 0.8 }[id] ?? 0.5)

// phones: only these posters need the loose ticket, the others have one in their text
const LOOSE = ['tv', 'show', 'crew', 'flash']

function useHere() {
  const [here, set] = useState('tv')
  useEffect(() => onFrame((s) => { const id = roomAt(s.p).id; set((o) => (o === id ? o : id)) }), [])
  return here
}

// the wall in miniature, like a sheet of stamps: every poster is a button
function WallMap({ here }) {
  const [over, setOver] = useState(null)
  return (
    <nav className="map" aria-label="Poster wall" onMouseLeave={() => setOver(null)}>
      <p aria-hidden="true">{nameOf(over || here) || 'The whole wall'}</p>
      <div>
        {ROOMS.filter((r) => !r.hide && !r.far).map((r) => {
          const [w, h] = r.span || [1, 1]
          return (
            <button
              key={r.id}
              aria-label={nameOf(r.id)}
              aria-current={here === r.id || undefined}
              style={{ gridArea: `${r.cell[1] + 1} / ${r.cell[0] + 1} / span ${h} / span ${w}`, background: INK[r.wall] }}
              onMouseEnter={() => setOver(r.id)} onFocus={() => setOver(r.id)} onBlur={() => setOver(null)}
              onClick={() => goTo(rest(r.id))}
            />
          )
        })}
      </div>
      <button className="find" aria-current={here === 'ring' || undefined} onClick={() => goTo(rest('ring'))}>Find us</button>
    </nav>
  )
}

// The only fixed furniture: a Register ticket, tucked behind the map like a stub.
// It steps aside where the poster itself already has a Register ticket.
export default function Nav() {
  const at = useHere()
  const [tall, setTall] = useState(false), [panning, setPanning] = useState(false)
  useEffect(() => {
    const q = matchMedia('(max-aspect-ratio: 105/100)'), set = () => setTall(q.matches)
    set(); q.addEventListener('change', set)
    // on a phone it would cover faces while the long posters slide past
    const stop = onFrame((s) => setPanning(['crew', 'flash'].some((id) => s.p > room[id].in + 0.35 && s.p < room[id].out + 0.4)))
    return () => { q.removeEventListener('change', set); stop() }
  }, [])
  const here = at === 'about' ? 'hero' : at
  const away = at === 'hero' || at === 'come' || (tall && (panning || !LOOSE.includes(at)))
  return (
    <aside className="corner">
      <div className={`stub ${away ? 'away' : ''}`} inert={away}><Ticket href={site.register}>Register</Ticket></div>
      {here !== 'tv' && <WallMap here={here} />}
    </aside>
  )
}
