import { useEffect, useRef } from 'react'
import type { Case, Mover, Side } from '../data/cases'

const ALL: Side[] = ['N', 'E', 'S', 'W']
/** נקודת ההמתנה, הכניסה לצומת, היציאה ממנו וסוף הדרך. נוסעים בצד ימין. */
const WAIT = { S: [168, 248], N: [132, 52], E: [248, 132], W: [52, 168] }
const IN = { S: [168, 185], N: [132, 115], E: [185, 132], W: [115, 168] }
const OUT = { N: [168, 115], S: [132, 185], E: [185, 168], W: [115, 132] }
const END = { N: [168, -40], S: [132, 340], E: [340, 168], W: [-40, 132] }
const RING = { in: { S: [168, 194], N: [132, 106], E: [194, 132], W: [106, 168] }, out: { N: [168, 106], S: [132, 194], E: [194, 168], W: [106, 132] } }
const vertical = (s: Side) => s === 'N' || s === 'S'

function pathOf(m: Mover, ring: boolean) {
  if (m.path) return m.path
  const at = (p: number[]) => p.join(' ')
  if (ring) return `M${at(WAIT[m.from])}L${at(RING.in[m.from])}A47.5 47.5 0 0 0 ${at(RING.out[m.to])}L${at(END[m.to])}`
  const a = IN[m.from]
  const b = OUT[m.to]
  const turn = vertical(m.from) === vertical(m.to) ? `L${at(b)}` : `Q${vertical(m.from) ? `${a[0]} ${b[1]}` : `${b[0]} ${a[1]}`} ${at(b)}`
  return `M${at(WAIT[m.from])}L${at(a)}${turn}L${at(END[m.to])}`
}

const INK = '#1b2340'

/** מצויר כשהחזית למעלה, ומסתובב לפי כיוון הנסיעה. */
function Shape({ m }: { m: Mover }) {
  if (m.kind === 'walker')
    return (
      <g>
        <ellipse rx="10" ry="6" fill="#b49cff" stroke={INK} strokeWidth="2" />
        <circle r="4.5" fill="#6b4a35" />
      </g>
    )
  if (m.kind === 'bike' || m.kind === 'moto')
    return (
      <g>
        <rect x={m.kind === 'moto' ? -3.5 : -2} y="-15" width={m.kind === 'moto' ? 7 : 4} height="30" rx="2" fill={INK} />
        <path d="M-8-7H8" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cy="2" rx="7" ry="6" fill={m.color} />
        <circle cy="1" r="4" fill="#fff" stroke={INK} strokeWidth="1.5" />
      </g>
    )
  return (
    <g>
      <rect x="-11" y="-18" width="22" height="36" rx="6" fill={m.kind === 'me' ? '#ffd33d' : m.color} stroke={INK} strokeWidth="2" />
      <path d="M-7.5-8Q0-12 7.5-8L6-2H-6ZM-6 9H6L7 13H-7Z" fill={INK} />
    </g>
  )
}

/** מקום התמרור: בצד ימין של הנהג שאליו הוא פונה */
const POST: Record<Side, [number, number]> = { S: [204, 224], N: [96, 76], E: [224, 96], W: [76, 204] }

const STOP = { S: 'M151 224H185', N: 'M115 76H149', E: 'M224 115V149', W: 'M76 151V185' }
const ZEBRA = { S: 'M212 212H114', N: 'M114 88H186', E: 'M212 114V186', W: 'M88 114V186' }
const LINE = { S: 'M150 186V300', N: 'M150 114V0', E: 'M186 150H300', W: 'M114 150H0' }
const ARM = { S: 'M114 150H186V300H114Z', N: 'M114 0H186V150H114Z', E: 'M150 114H300V186H150Z', W: 'M0 114H150V186H0Z' }

const STEP_MS = 1500

/** מבט מלמעלה על מצב בכביש. play מפעיל את התנועה לפי הסדר הנכון. */
export function Junction({ c, solved = false, play = 0 }: { c: Case; solved?: boolean; play?: number }) {
  const { layout, arms = ALL, signs = {}, lights = {}, crossing, officer, parked = [], movers } = c.scene
  const ring = layout === 'roundabout'
  const svg = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const items = [...svg.current!.querySelectorAll<SVGGElement>('[data-mover]')].map((g) => {
      const path = g.previousElementSibling as SVGPathElement
      return { g, path, length: path.getTotalLength(), turn: c.order.findIndex((group) => group.includes(g.dataset.mover!)) }
    })
    const place = (time: number) => {
      for (const { g, path, length, turn } of items) {
        const t = Math.min(1, Math.max(0, (time - turn * STEP_MS) / (STEP_MS * 1.25)))
        const at = length * (t * t * (1.6 - 0.6 * t))
        const p = path.getPointAtLength(at)
        const ahead = path.getPointAtLength(Math.min(length, at + 1))
        const back = path.getPointAtLength(Math.max(0, at - 1))
        g.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${(Math.atan2(ahead.y - back.y, ahead.x - back.x) * 180) / Math.PI + 90})`)
      }
    }
    place(0)
    if (!play || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const total = c.order.length * STEP_MS + 900
    let start = 0
    let frame = requestAnimationFrame(function tick(now) {
      start ||= now + 500
      place(now - start < total ? now - start : 0)
      if (now - start < total) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [c, play])

  return (
    <svg ref={svg} className="junction" viewBox="0 0 300 300" role="img" aria-label={c.see}>
      <rect width="300" height="300" fill="#bfe8c9" />
      <g fill="#e9ecf5">
        {layout === 'yard' && <path d="M0 92H300V218H0Z" />}
        {layout !== 'yard' && arms.map((a) => <path key={a} d={ARM[a]} stroke="#e9ecf5" strokeWidth="14" />)}
        {ring && <circle cx="150" cy="150" r="78" />}
      </g>
      <g fill="#2c3557">
        {arms.map((a) => a === 'S' && layout === 'yard' ? <path key={a} d="M140 218H196V300H140Z" fill="#8f97ad" /> : <path key={a} d={ARM[a]} />)}
        {layout === 'yard' && <path d="M140 188H196V218H140Z" fill="#d3d8e6" />}
        {ring && <circle cx="150" cy="150" r="70" />}
      </g>
      {ring && <circle cx="150" cy="150" r="26" fill="#8fd6a3" stroke="#fff" strokeWidth="4" />}
      <g fill="none" stroke="#fff">
        {arms.map((a) => (a === 'S' && layout === 'yard' ? null : <path key={a} d={layout === 'street' ? 'M150 0V300' : LINE[a]} strokeWidth="2.5" strokeDasharray="12 10" clipPath={ring ? 'url(#outside)' : undefined} />))}
        {layout === 'yard' && <path d="M0 150H300" strokeWidth="2.5" strokeDasharray="12 10" />}
        {arms.map((a) => (signs[a] === 'stop' || lights[a]) && a !== crossing && <path key={a} d={STOP[a]} strokeWidth="5" />)}
        {crossing && <path d={ZEBRA[crossing]} strokeWidth="18" strokeDasharray="6 6" />}
      </g>
      <clipPath id="outside">
        <path d="M0 0H300V300H0ZM80 80V220H220V80Z" clipRule="evenodd" />
      </clipPath>
      {parked.map(([x, y]) => (
        <g key={y} transform={`translate(${x} ${y})`}>
          <Shape m={{ id: '', kind: 'car', color: '#c3c9d9', from: 'S', to: 'N' }} />
        </g>
      ))}
      {officer && (
        <g transform="translate(150 150)">
          <path d="M-20 0H20" stroke="#1556a8" strokeWidth="6" strokeLinecap="round" />
          <circle r="9" fill="#1556a8" stroke="#fff" strokeWidth="2" />
          <circle r="4.5" fill="#fff" />
        </g>
      )}
      {arms.map((a) => (
        <g key={a} transform={`translate(${POST[a]})`}>
          {signs[a] === 'yield' && <path d="M0 11-12-9H12Z" fill="#fff" stroke="#c8201a" strokeWidth="4" strokeLinejoin="round" />}
          {signs[a] === 'stop' && (
            <>
              <path d="M-6-14H6L14-6V6L6 14H-6L-14 6V-6Z" fill="#c8201a" stroke="#fff" strokeWidth="1.5" />
              <text y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff">
                עצור
              </text>
            </>
          )}
          {lights[a] && (
            <>
              <rect x="-7" y="-17" width="14" height="34" rx="5" fill={INK} stroke="#fff" strokeWidth="1.5" />
              {(['red', 'yellow', 'green'] as const).map((l, i) => (
                <circle key={l} cy={-10 + i * 10} r="3.8" className={l === 'yellow' && lights[a] === l ? 'blink' : undefined} fill={lights[a] === l ? { red: '#ff4a36', yellow: '#ffd33d', green: '#3ee08a' }[l] : '#4b5575'} />
              ))}
            </>
          )}
        </g>
      ))}
      {movers.map((m) => {
        const d = pathOf(m, ring)
        const [x, y] = d.match(/-?\d+(?:\.\d+)?/g)!.map(Number)
        // המספר והכיתוב יושבים מאחורי הרכב
        const [dx, dy] = m.kind === 'walker' ? [0, 20] : { S: [0, 31], N: [0, -31], E: [31, 0], W: [-31, 0] }[m.from]
        return (
          <g key={m.id}>
            <path d={d} fill="none" stroke={m.kind === 'me' ? '#ffd33d' : m.color ?? '#b49cff'} strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" opacity=".85" />
            <g data-mover={m.id}>
              <Shape m={m} />
            </g>
            {(solved || m.kind === 'me') && (
              <g transform={`translate(${x + dx} ${y + dy})`} className="tag-me">
                <rect x={solved ? -10 : -15} y="-9" width={solved ? 20 : 30} height="18" rx="9" fill="#fff" stroke={INK} strokeWidth="1.5" />
                <text y="4.5" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>
                  {solved ? c.order.findIndex((g) => g.includes(m.id)) + 1 : 'אתה'}
                </text>
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}
