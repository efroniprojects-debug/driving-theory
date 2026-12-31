import { Brand } from './Contact'
import type { ReactNode } from 'react'

/** מכונית הלימוד, עם שלט ה"ל" על הגג. נוסעת שמאלה, בכיוון הקריאה. */
export const Car = () => (
  <svg className="car" viewBox="0 -9 64 42" aria-hidden>
    <rect x="29" y="-8" width="14" height="11" rx="2" fill="#fff" stroke="#1b2340" strokeWidth="1.5" />
    <path d="M33.5-6v2.7h5c0 2-1 3.3-2.8 4.5" fill="none" stroke="#e02d2d" strokeWidth="1.8" />
    <path d="M3 26v-6c0-4 3-5.5 7-6l8-1.5C22 6 26 3 32 3h9c6 0 9 4 12 9.5l4 .8c3 .7 4 2.7 4 5.7v7Z" fill="#ff6f4e" />
    <path d="M3 26v-4h58v4Z" fill="#d94c2d" />
    <path d="M22 13c2.5-4.5 5-6.5 9.5-6.5H34V13ZM37 6.5h4c4 0 6 2.5 8 6.5H37Z" fill="#d8f7fb" />
    <path d="M3 18.5h4.5v3H3Z" fill="#ffd33d" />
    {[16, 48].map((x) => (
      <g key={x}>
        <circle cx={x} cy="26" r="6" fill="#1b2340" />
        <circle cx={x} cy="26" r="2.4" fill="#fff" />
      </g>
    ))}
  </svg>
)

interface Props {
  /** כמה מהדרך כבר נסענו, בין 0 ל-1 */
  at: number
  party?: boolean
  className?: string
  children?: ReactNode
}

/** הנוף: המכונית מתקדמת בכביש אל דגל הסיום לפי ההתקדמות האמיתית. */
export function Scene({ at, party, className = '', children }: Props) {
  return (
    <div className={`scene ${className}`}>
      <svg className="land" viewBox="0 0 400 230" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <defs>
          <linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#62cfd6" />
            <stop offset="1" stopColor="#8fe3df" />
          </linearGradient>
          <linearGradient id="hill-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#25b59a" />
            <stop offset="1" stopColor="#179a86" />
          </linearGradient>
        </defs>
        <circle className="sun" cx="92" cy="84" r="46" fill="#ffe58a" opacity=".55" />
        <circle className="sun" cx="92" cy="84" r="31" fill="#ffd33d" />
        <g className="clouds" fill="#fff">
          <path transform="translate(-72 26)" d="M250 62a13 13 0 0 1 24-7 17 17 0 0 1 32 4 11 11 0 0 1 2 21h-55a9 9 0 0 1-3-18Z" />
          <path transform="translate(300 74)" d="M20 40a8 8 0 0 1 15-4 11 11 0 0 1 21 3 7 7 0 0 1 1 13H22a6 6 0 0 1-2-12Z" opacity=".8" />
        </g>
        <g className="hills">
          <path d="M0 150c40-42 82-46 128-12 34-40 88-58 140-18 40-30 88-28 132 8v102H0Z" fill="url(#hill-far)" />
          <path d="M0 178c52-32 104-32 160-6 60-34 150-40 240 0v58H0Z" fill="url(#hill-near)" />
          <path d="M160 172c60-34 150-40 240 0v10c-90-38-170-34-226-4Z" fill="#4fcfae" />
          {[
            [208, 1],
            [232, 0.72],
            [352, 1.1],
          ].map(([x, s]) => (
            <g key={x} transform={`translate(${x} 188) scale(${s})`}>
              <path d="M-2 0h4v-16h-4Z" fill="#7a4a34" />
              <path d="M0-52c11 0 17 12 15 23-1 9-8 13-15 13s-14-4-15-13C-17-40-11-52 0-52Z" fill="#0f7d72" />
              <path d="M0-52c-11 0-17 12-15 23 1 9 8 13 15 13-7-8-8-26 0-36Z" fill="#17988a" />
            </g>
          ))}
        </g>
        <path d="M0 186h400v44H0Z" fill="#2c3557" />
        <path d="M0 186h400v4H0Z" fill="#f4f6fb" />
        <path d="M0 210h400" stroke="#ffd33d" strokeWidth="4" strokeDasharray="22 16" />
      </svg>
      <svg className="finish" viewBox="0 0 40 70" aria-hidden>
        <path d="M34 2v68" stroke="#1b2340" strokeWidth="4" strokeLinecap="round" />
        <path d="M34 4H4v26h30Z" fill="#fff" />
        <path d="M4 4h10v9H4Zm20 0h10v9H24Zm-10 9h10v9H14Zm-10 9h10v8H4Zm20 0h10v8H24Z" fill="#1b2340" />
      </svg>
      <div className="driver" style={{ insetInlineStart: `${4 + Math.min(1, Math.max(0, at)) * 60}%` }}>
        <Car />
      </div>
      {party && <Confetti />}
      <div className="scene-text">
        {children}
        <Brand />
      </div>
    </div>
  )
}

const COLORS = ['#ff6f4e', '#ffd33d', '#fff', '#a78bfa', '#5aa9ff']
const Confetti = () => (
  <div className="confetti" aria-hidden>
    {Array.from({ length: 28 }, (_, i) => (
      <i key={i} style={{ insetInlineStart: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 7) * 0.12}s`, rotate: `${i * 47}deg` }} />
    ))}
  </div>
)
