import type { SignShape as Shape } from '../data/lessons'

const RED = '#c8201a'
const BLUE = '#1556a8'

const SHAPES: Record<Shape, [string, React.ReactNode]> = {
  warning: ['אזהרה', <path key="s" d="M50 12 92 86H8Z" fill="#fff" stroke={RED} strokeWidth="10" strokeLinejoin="round" />],
  prohibition: ['איסור', <circle key="s" cx="50" cy="50" r="38" fill="#fff" stroke={RED} strokeWidth="11" />],
  mandatory: ['הוראה', <circle key="s" cx="50" cy="50" r="42" fill={BLUE} />],
  stop: [
    'עצור',
    <g key="s">
      <path d="M32 6h36l26 26v36L68 94H32L6 68V32Z" fill={RED} />
      <text x="50" y="59" textAnchor="middle" fontSize="25" fontWeight="700" fill="#fff">
        עצור
      </text>
    </g>,
  ],
  yield: ['תן זכות קדימה', <path key="s" d="M50 88 8 14h84Z" fill="#fff" stroke={RED} strokeWidth="10" strokeLinejoin="round" />],
  info: ['מידע', <rect key="s" x="6" y="22" width="88" height="56" rx="6" fill={BLUE} />],
}

export function SignShape({ shape }: { shape: Shape }) {
  const [label, drawing] = SHAPES[shape]
  return (
    <figure className="sign">
      <svg viewBox="0 0 100 100" aria-hidden>
        {drawing}
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  )
}
