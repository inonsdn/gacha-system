import type { PointerEventHandler, ReactNode } from 'react'
import { useId } from 'react'
import type { Machine } from './api'

const R = 16
/** Where ball n rests: rows of 7, filled from the floor of the window. */
function spot(n: number) {
  const row = Math.floor(n / 7), col = n % 7
  return { x: 46 + col * 32.6 + (row % 2) * 14, y: 228 - row * 27.6, turn: (n * 97) % 360 }
}

export const Capsule = ({ color, r = R }: { color: string; r?: number }) => (
  <>
    <circle r={r} fill={color} />
    <path d={`M${-r} 0a${r} ${r} 0 0 1 ${2 * r} 0Z`} fill="#fff" opacity=".6" />
    <path d={`M${-r} 0h${2 * r}`} stroke="#2a1440" strokeOpacity=".28" strokeWidth={r / 9} />
  </>
)

export function ballColor(m: Pick<Machine, 'capsule' | 'color'>, n: number) {
  return [m.capsule, '#ff6b6b', '#4cc9f0', m.capsule, '#80ed99', '#f9a8ff'][(n * 5 + 2) % 6]
}

type Props = {
  machine: Pick<Machine, 'name' | 'price' | 'color' | 'capsule' | 'remaining' | 'total'>
  shaking?: boolean
  angle?: number
  coin?: boolean
  /** Colour of the ball lying in the chute. */
  prize?: string
  onPrize?: () => void
  knob?: { onPointerDown: PointerEventHandler; onPointerMove: PointerEventHandler; onPointerUp: PointerEventHandler; onPointerCancel: PointerEventHandler }
  children?: ReactNode
}

export function MachineArt({ machine: m, shaking, angle = 0, coin, prize, onPrize, knob }: Props) {
  const id = useId()
  return (
    <svg viewBox="0 0 300 432" className="machine" aria-hidden={!knob}>
      <defs>
        <linearGradient id={id + 'g'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8f8ff" /><stop offset="1" stopColor="#a9d8ea" /></linearGradient>
        <linearGradient id={id + 'k'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#c9c3d6" /></linearGradient>
        <clipPath id={id + 'c'}><rect x="8" y="6" width="284" height="410" rx="20" /></clipPath>
        <clipPath id={id + 'w'}><rect x="24" y="66" width="252" height="180" rx="10" /></clipPath>
        <clipPath id={id + 'o'}><path d="M188 392v-50q0 -20 20 -20h46q20 0 20 20v50Z" /></clipPath>
      </defs>
      <rect x="26" y="408" width="44" height="18" rx="4" fill="#2a1440" /><rect x="230" y="408" width="44" height="18" rx="4" fill="#2a1440" />
      <g clipPath={`url(#${id}c)`}>
        <rect width="300" height="420" fill={m.color} />
        <path d="M280 0h20v420h-20Z" fill="#2a1440" opacity=".25" /><path d="M8 6h7v410H8Z" fill="#fff" opacity=".3" />
      </g>
      <rect x="24" y="16" width="252" height="42" rx="10" fill="#fff" />
      <text x="150" y="45" textAnchor="middle" className="sign">{m.name}</text>

      <rect x="24" y="66" width="252" height="180" rx="10" fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}w)`}>
        <g className={shaking ? 'balls shaking' : 'balls'}>
          {Array.from({ length: Math.min(m.remaining, 42) }, (_, n) => {
            const { x, y, turn } = spot(n)
            return <g key={n} transform={`translate(${x} ${y}) rotate(${turn})`}><Capsule color={ballColor(m, n)} /></g>
          })}
        </g>
        <path d="M44 60h34L20 190v-70ZM92 60h12L20 250v-28Z" fill="#fff" opacity=".32" />
      </g>
      <rect x="24" y="66" width="252" height="180" rx="10" fill="none" stroke="#2a1440" strokeOpacity=".35" strokeWidth="4" />
      {m.remaining === 0 && m.total > 0 && (
        <g transform="rotate(-7 150 156)"><rect x="72" y="126" width="156" height="58" rx="8" fill="#fff" /><text x="150" y="166" textAnchor="middle" className="sign" fill="#d6002a">หมดตู้แล้ว</text></g>
      )}

      <rect x="24" y="254" width="252" height="36" rx="8" fill="#2a1440" />
      <text x="150" y="280" textAnchor="middle" className="lcd">{m.total ? `เหลือ ${m.remaining} / ${m.total} ลูก` : 'ตู้ว่าง'}</text>

      <rect x="24" y="298" width="252" height="102" rx="10" fill="#fff" />
      <path d="M188 392v-50q0 -20 20 -20h46q20 0 20 20v50Z" fill="#2a1440" transform="translate(-6 0)" />
      <g transform="translate(-6 0)" clipPath={`url(#${id}o)`}>
        {prize && (
          <g className="prize" onClick={onPrize}><g transform="translate(231 366) rotate(-24)"><Capsule color={prize} r={25} /></g></g>
        )}
        {!prize && <path d="M188 320h86v30h-86Z" fill="#5a4578" />}
      </g>
      <rect x="150" y="306" width="24" height="38" rx="5" fill="#c9c3d6" /><rect x="160" y="312" width="4" height="26" rx="2" fill="#2a1440" />
      {coin && <circle className="coin" cx="162" cy="325" r="13" fill="#ffc400" stroke="#c98a00" strokeWidth="3" />}
      {m.price > 0 && <text x="160" y="370" textAnchor="middle" className="price">฿{m.price}</text>}

      <g className={knob ? 'knob' : undefined} {...knob}>
        <circle cx="86" cy="349" r="49" fill={m.color} />
        <g transform={`rotate(${angle} 86 349)`}>
          <circle cx="86" cy="349" r="41" fill={`url(#${id}k)`} />
          <rect x="74" y="310" width="24" height="78" rx="12" fill={m.color} /><rect x="78" y="314" width="5" height="70" rx="2.5" fill="#fff" opacity=".4" />
          <circle cx="86" cy="319" r="4" fill="#fff" />
        </g>
      </g>
    </svg>
  )
}
