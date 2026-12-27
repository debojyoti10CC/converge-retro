import { useEffect, useRef, useState } from 'react'
import Cue from './Cue'
import LiveMap from './LiveMap'
import { crew, events, photos, schedule, site } from '../content'
import { goTo, onFrame, story } from '../story'
import { ROOMS, room } from '../plan'

export const Ticket = ({ href, children, tone = 'gold', ...rest }) => (
  <a className={`ticket ${tone}`} href={href} target="_blank" rel="noopener noreferrer" {...rest}><span>{children}</span></a>
)

// phones: the Register ticket is part of each text panel, so it never sits on the lettering
const Pass = ({ tone }) => <p className="pass"><Ticket href={site.register} tone={tone}>Register</Ticket></p>

function Television() {
  return (
    <Cue id="tv" className="tv">
      <button className="ticket paper" onClick={() => goTo(room.hero.in + 0.25)}><span>Scroll to step inside</span></button>
    </Cue>
  )
}

function Hero() {
  return (
    <Cue id="hero" className="hero">
      <div>
        <p className="when"><b>{site.dates}</b></p>
        <h1><span className="sr">CONVERGE 2026. </span>The flagship event of {site.host}</h1>
        <p>{site.venue}, Kolkata</p>
      </div>
      <p className="tickets"><Ticket href={site.register}>Register</Ticket><Ticket href={site.brochure} tone="blue">Get the brochure</Ticket></p>
    </Cue>
  )
}

function About() {
  return (
    <Cue id="about" className="about">
      <h2>Three days, nine events, one campus.</h2>
      <p>IEEE CS, IEM is back with another CONVERGE, a true technical extravaganza. This time it has gone fully retro. Be a part of it and take home an experience to cherish for a lifetime.</p>
    </Cue>
  )
}

const side = { idea: 'left', code: 'right', talk: 'left', games: 'right', mind: 'left', talent: 'right', creator: 'left', agentic: 'right', core: 'left' }
function Event({ id }) {
  const e = events[id]
  return (
    <Cue id={id} className={`event ${side[id]}`}>
      <Pass tone={['gold', 'orange'].includes(room[id].wall) ? 'paper' : 'gold'} />
      <div>
        <h2 className={e.tail ? 'tail' : ''}><span className="sr">{e.name}: </span>{e.tail || <span className="sr">{e.group}</span>}</h2>
        <p className="when"><b>{e.day}</b>{e.time}</p>
        <p className="what">{e.about}</p>
      </div>
      <dl>
        {e.steps.map(([a, b]) => <div key={a + b}><dt>{a}</dt><dd>{b}</dd></div>)}
      </dl>
    </Cue>
  )
}

const DAYS = Object.keys(schedule)
function Showtimes() {
  const r = room.show
  const [[day, item], set] = useState([0, 0])
  const now = useRef('0-0')
  useEffect(() => onFrame((s) => {
    if (s.p < r.in - 1 || s.p > r.out + 1) return
    // scrolling plays through the three days, one entry at a time
    const u = Math.min(0.9999, Math.max(0, (s.p - r.in + 0.1) / (r.stay + 0.1))) * DAYS.length
    const d = Math.floor(u), list = schedule[DAYS[d]].items
    const i = Math.min(list.length - 1, Math.floor((u - d) * 1.12 * list.length))
    if (now.current !== `${d}-${i}`) { now.current = `${d}-${i}`; story.clock = list[i][0]; set([d, i]) }
  }), [])
  const jump = (d, i = 0) => {
    const n = schedule[DAYS[d]].items.length
    goTo(r.in - 0.1 + ((d + (i + 0.4) / n / 1.12) / DAYS.length) * (r.stay + 0.1))
  }
  return (
    <Cue id="show" className="show">
      <h2 className="sr">Showtimes: the full timetable</h2>
      <div className="days" role="tablist" aria-label="Pick a day">
        {DAYS.map((d, i) => <button key={d} role="tab" aria-selected={i === day} onClick={() => jump(i)}><b>{d}</b>{schedule[d].date}</button>)}
      </div>
      {/* all three days are laid out in the same place, so the panel never changes height */}
      <div className="deck">
        {DAYS.map((name, d) => (
          <ol key={name} role="tabpanel" aria-label={name} className={d === day ? 'on' : ''} style={{ '--rows': schedule[name].items.length }} inert={d !== day}>
            {schedule[name].items.map(([h, t, what, where], i) => (
              <li key={h + what} className={d === day && i === item ? 'now' : ''} style={{ '--i': i }}>
                <button onClick={() => jump(d, i)}><time>{t}</time><span>{what}</span><em>{where}</em></button>
              </li>
            ))}
          </ol>
        ))}
      </div>
    </Cue>
  )
}

function Crew() {
  return (
    <Cue id="crew" className="quiet">
      <h2 className="sr">The crew</h2>
      <ul className="sr">{crew.map(([n, r]) => <li key={n}>{n}, {r}</li>)}</ul>
    </Cue>
  )
}
function Flash() {
  return (
    <Cue id="flash" className="quiet">
      <h2 className="sr">Flashback 2k25: {photos.length} photos from last year’s CONVERGE</h2>
    </Cue>
  )
}

const place = encodeURIComponent(site.place)
function Ring() {
  return (
    <Cue id="ring" className="event left ring">
      <h2 className="sr">Find us, or give us a ring</h2>
      <div>
        <p className="what"><b>{site.venue}</b>{site.addressLines.map((l) => <span key={l}>{l}</span>)}<span>Metro: {site.metro}</span></p>
      </div>
      <div>
        {site.phones.map((n) => <a key={n} className="number" href={`tel:${n.replace(/ /g, '')}`}>{n}</a>)}
        <a className="mail" href={`mailto:${site.email}`}>{site.email}</a>
        <p className="social">{site.social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer">{n}</a>)}</p>
      </div>
      <p className="tickets"><Ticket href={`https://www.google.com/maps/dir/?api=1&destination=${place}`}>Get directions</Ticket><span className="pass"><Ticket href={site.register}>Register</Ticket></span></p>
    </Cue>
  )
}

const LOGOS = [['converge', 'CONVERGE', 420, 78], ['iem', 'Institute of Engineering and Management', 174, 120], ['ieeecs', 'IEEE Computer Society, IEM Student Branch Chapter', 275, 120]]
function Finale() {
  return (
    <Cue id="come" className="finale">
      <h2 className="sr">Come one, come all</h2>
      <p className="credits">{LOGOS.map(([f, alt, w, h]) => <img key={f} src={`${import.meta.env.BASE_URL}logos/${f}.webp`} alt={alt} width={w} height={h} />)}</p>
      <p>CONVERGE 2026, {site.dates}. {site.venue}, Kolkata.</p>
      <p className="tickets"><Ticket href={site.register}>Register</Ticket><Ticket href={site.brochure} tone="paper">Get the brochure</Ticket></p>
      <button className="again" onClick={() => goTo(0)}>Back to the start</button>
    </Cue>
  )
}

export default function Copy() {
  return (
    <main>
      <LiveMap />
      <Television /><Hero /><About />
      {ROOMS.filter((r) => events[r.id]).map((r) => <Event key={r.id} id={r.id} />)}
      <Showtimes /><Crew /><Flash /><Ring /><Finale />
    </main>
  )
}
