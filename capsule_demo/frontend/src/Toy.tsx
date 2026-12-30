import type { ReactNode } from 'react'

const INK = '#2a1440'

type Mood = 'smile' | 'sleep' | 'yawn' | 'pout'
function Face({ y = 54, x = 50, w = 12, mood = 'smile' }: { x?: number; y?: number; w?: number; mood?: Mood }) {
  const line = { fill: 'none', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' as const }
  return (
    <g>
      {mood === 'sleep' || mood === 'yawn'
        ? [-1, 1].map((s) => <path key={s} d={`M${x + s * w - 4} ${y}q4 4 8 0`} {...line} />)
        : [-1, 1].map((s) => (
          <g key={s}><circle cx={x + s * w} cy={y} r="3.6" fill={INK} /><circle cx={x + s * w + 1.2} cy={y - 1.3} r="1.2" fill="#fff" /></g>
        ))}
      {[-1, 1].map((s) => <ellipse key={s} cx={x + s * (w + 7)} cy={y + 6} rx="4" ry="2.4" fill="#ff5d7a" opacity=".55" />)}
      {mood === 'yawn' ? <ellipse cx={x} cy={y + 8} rx="4" ry="5" fill="#8c1c3a" />
        : <path d={mood === 'pout' ? `M${x - 4} ${y + 8}q4 -5 8 0` : `M${x - 4} ${y + 5}q2 4 4 0q2 4 4 0`} {...line} />}
    </g>
  )
}

/** Cat ears that sit behind a body whose top is near y. */
const Ears = ({ y, fill, gap = 17 }: { y: number; fill: string; gap?: number }) => (
  <>{[-1, 1].map((s) => (
    <g key={s}>
      <path d={`M${50 + s * (gap - 11)} ${y + 8}L${50 + s * (gap + 5)} ${y - 13}L${50 + s * (gap + 13)} ${y + 12}Z`} fill={fill} strokeLinejoin="round" stroke={fill} strokeWidth="4" />
      <path d={`M${50 + s * (gap - 4)} ${y + 4}L${50 + s * (gap + 4)} ${y - 7}L${50 + s * (gap + 8)} ${y + 6}Z`} fill="#ff9fb0" />
    </g>
  ))}</>
)

const Ghost = ({ fill, shade, children }: { fill: string; shade: string; children?: ReactNode }) => (
  <>
    <path d="M22 88V46a28 30 0 0 1 56 0V88q-7 -9 -14 0q-7 -9 -14 0q-7 -9 -14 0q-7 -9 -14 0Z" fill={fill} />
    <path d="M66 21a28 30 0 0 1 12 25V88q-7 -9 -14 0q6 -34 2 -67Z" fill={shade} />
    {children}
  </>
)

const Pot = ({ fill, shade }: { fill: string; shade: string }) => (
  <><path d="M30 70h40l-5 24H35Z" fill={fill} /><path d="M58 70h12l-5 24h-9Z" fill={shade} /><rect x="26" y="64" width="48" height="10" rx="4" fill={fill} /></>
)

const art: Record<string, ReactNode> = {
  toast: <>
    <Ears y={26} fill="#b5651d" gap={20} />
    <path d="M18 38q0 -18 18 -18h28q18 0 18 18q0 8 -5 11v35q0 6 -6 6H29q-6 0 -6 -6V49q-5 -3 -5 -11Z" fill="#b5651d" />
    <path d="M25 38q0 -11 12 -11h26q12 0 12 11q0 5 -5 8v32q0 5 -5 5H35q-5 0 -5 -5V46q-5 -3 -5 -8Z" fill="#ffe3b0" />
    <rect x="42" y="66" width="17" height="13" rx="3" fill="#ffd23f" transform="rotate(-8 50 72)" />
    <Face y={49} />
  </>,
  bun: <>
    <Ears y={34} fill="#f3e6d8" gap={20} />
    <path d="M10 70q0 -42 40 -42t40 42q0 18 -20 18H30q-20 0 -20 -18Z" fill="#fffaf2" />
    <path d="M70 34q20 10 20 36q0 18 -20 18h-8q14 -20 8 -54Z" fill="#ecdccb" />
    <path d="M50 28q-3 7 -10 9M50 28q3 7 10 9M50 28v10" stroke="#d9c3ac" strokeWidth="3" fill="none" strokeLinecap="round" />
    <Face y={60} w={15} />
  </>,
  croissant: <>
    <Ears y={34} fill="#c9781f" gap={16} />
    <path d="M6 76q4 -48 44 -48t44 48q-2 10 -12 6q-10 -18 -32 -18t-32 18q-10 4 -12 -6Z" fill="#e9a03b" />
    <path d="M27 36l7 32M73 36l-7 32M14 54l12 18M86 54l-12 18" stroke="#b9691a" strokeWidth="3.5" strokeLinecap="round" />
    <Face y={48} w={10} />
  </>,
  donut: <>
    <Ears y={24} fill="#d98c4a" gap={20} />
    <circle cx="50" cy="54" r="36" fill="#d98c4a" />
    <path d="M17 52a33 33 0 0 1 66 0q-1 12 -8 9t-9 6t-11 1t-12 2t-10 -4t-9 -2t-7 -12Z" fill="#ff7fa5" />
    <circle cx="50" cy="74" r="7" fill="#8f4a1c" />
    {[[28, 40, 30], [40, 29, -20], [60, 30, 50], [73, 42, -40], [50, 38, 80]].map(([x, y, r], i) =>
      <rect key={i} x={x - 4} y={y - 1.5} width="8" height="3" rx="1.5" fill={['#fff', '#ffd23f', '#7ad7f0'][i % 3]} transform={`rotate(${r} ${x} ${y})`} />)}
    <Face y={52} />
  </>,
  goldloaf: <>
    <Ears y={34} fill="#e09f00" gap={20} />
    <rect x="12" y="30" width="76" height="54" rx="24" fill="#ffc400" />
    <path d="M66 30q22 0 22 24v6q0 24 -22 24h-8q16 -26 8 -54Z" fill="#e09f00" />
    <path d="M24 42q6 -6 16 -6" stroke="#fff3b8" strokeWidth="5" strokeLinecap="round" fill="none" />
    <path d="M34 26l4 -14l8 9l4 -13l4 13l8 -9l4 14Z" fill="#ff4d6d" />
    <Face y={57} w={14} />
  </>,
  sheet: <Ghost fill="#f7f5ff" shade="#d8d2f2">
    {[[36, 34], [58, 28], [66, 74], [34, 74]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#a9b8ff" />)}
    <Face y={52} mood="sleep" />
  </Ghost>,
  umbrella: <Ghost fill="#f7f5ff" shade="#d8d2f2">
    <path d="M10 34q4 -28 40 -28t40 28q-10 -8 -20 0q-10 -8 -20 0q-10 -8 -20 0q-10 -8 -20 0Z" fill="#e5383b" />
    <path d="M62 7q26 5 28 27q-10 -8 -20 0q0 -18 -8 -27Z" fill="#b3202a" />
    <Face y={54} />
  </Ghost>,
  lantern: <>
    <rect x="36" y="8" width="28" height="9" rx="3" fill={INK} /><rect x="36" y="82" width="28" height="9" rx="3" fill={INK} />
    <rect x="16" y="16" width="68" height="67" rx="28" fill="#ff7a2f" />
    <path d="M62 16q22 2 22 28v11q0 28 -22 28q12 -34 0 -67Z" fill="#d9541a" />
    <path d="M20 34h60M17 66h66" stroke="#ffc08a" strokeWidth="2.5" />
    <Face y={48} w={14} />
  </>,
  candle: <>
    <path d="M50 2q14 14 0 25q-14 -11 0 -25Z" fill="#ff9f1c" /><path d="M50 12q6 8 0 14q-6 -6 0 -14Z" fill="#fff0a8" />
    <path d="M28 88V38q0 -10 10 -10h24q10 0 10 10v50Z" fill="#cdbcff" />
    <path d="M60 28h2q10 0 10 10v50H58q8 -30 2 -60Z" fill="#a992ee" />
    <path d="M28 38q0 -10 10 -10h24q10 0 10 10v6q-5 8 -9 0t-10 2t-10 1t-9 -1t-6 -2Z" fill="#f1ebff" />
    <ellipse cx="50" cy="88" rx="32" ry="6" fill={INK} />
    <Face y={60} w={10} />
  </>,
  moonghost: <>
    <path d="M66 8a44 44 0 1 0 26 56a34 34 0 0 1 -26 -56Z" fill="#ffd84d" />
    <path d="M22 80a44 44 0 0 0 70 -16a38 38 0 0 1 -70 16Z" fill="#eeb31e" />
    <path d="M80 18l3 7l7 1l-5 5l1 7l-6 -4l-6 4l1 -7l-5 -5l7 -1Z" fill="#fff6c9" />
    <Face x={36} y={54} w={10} mood="sleep" />
  </>,
  cactus: <>
    <path d="M22 52v-8M78 46v-8" stroke="#2f8f57" strokeWidth="13" strokeLinecap="round" /><path d="M22 52h14M78 46H64" stroke="#2f8f57" strokeWidth="11" strokeLinecap="round" />
    <rect x="31" y="14" width="38" height="56" rx="19" fill="#43b773" /><path d="M58 16a19 19 0 0 1 11 17v37H58Z" fill="#2f8f57" />
    <circle cx="50" cy="13" r="7" fill="#ff6f91" /><circle cx="50" cy="13" r="3" fill="#ffd23f" />
    <Pot fill="#f08a4b" shade="#cf6a2d" /><Face y={42} w={9} mood="sleep" />
  </>,
  mushroom: <>
    <path d="M34 50h32l5 32q0 8 -8 8H37q-8 0 -8 -8Z" fill="#fff1dc" /><path d="M58 50h8l5 32q0 8 -8 8h-7Z" fill="#e6d0b2" />
    <path d="M8 52q0 -42 42 -42t42 42q0 6 -8 6H16q-8 0 -8 -6Z" fill="#e5383b" /><path d="M66 13q26 10 26 39q0 6 -8 6H70q8 -24 -4 -45Z" fill="#b8252f" />
    {[[30, 34, 7], [54, 24, 8], [72, 42, 6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" />)}
    <Face y={67} w={10} mood="yawn" />
  </>,
  sprout: <>
    <path d="M50 44V24" stroke="#43a047" strokeWidth="5" /><path d="M50 27q-4 -20 -28 -17q3 21 28 17Z" fill="#6cc551" /><path d="M50 27q4 -20 28 -17q-3 21 -28 17Z" fill="#43a047" />
    <ellipse cx="50" cy="66" rx="29" ry="26" fill="#f4e3a1" /><path d="M62 42q17 8 17 24t-17 24q9 -24 0 -48Z" fill="#dcc36c" />
    <Face y={64} mood="sleep" />
  </>,
  tulip: <>
    <path d="M50 68V44" stroke="#3b9a55" strokeWidth="5" /><path d="M50 66q-20 0 -22 -18q18 2 22 18Z" fill="#53b86f" />
    <path d="M26 14l12 9l12 -14l12 14l12 -9v20q0 20 -24 20t-24 -20Z" fill="#ff7fa5" /><path d="M62 23l12 -9v20q0 18 -18 20q10 -14 6 -31Z" fill="#e0557f" />
    <Pot fill="#6fb7e9" shade="#4794ca" /><Face y={36} w={9} mood="sleep" />
  </>,
  clover: <>
    <path d="M52 56q2 24 14 36" stroke="#1f8a4d" strokeWidth="6" fill="none" strokeLinecap="round" />
    {[0, 90, 180, 270].map((r) => <path key={r} d="M50 48q-22 -10 -20 -26q3 -14 20 -6q17 -8 20 6q2 16 -20 26Z" fill={r % 180 ? '#2fae66' : '#45cc7f'} transform={`rotate(${r + 45} 50 48)`} />)}
    <circle cx="50" cy="48" r="17" fill="#ffd84d" /><Face y={46} w={7} />
  </>,
  whale: <>
    <path d="M36 24q0 -12 -9 -14M36 24q0 -12 9 -14" stroke="#8fdcf5" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M6 60q0 -34 34 -34q24 0 34 22q8 2 10 -14q-12 -2 -12 -12q9 -2 14 5q6 -6 12 -3q-1 12 -9 14q4 48 -47 48q-36 0 -36 -26Z" fill="#3f8efc" />
    <path d="M8 68q30 14 60 -2q-6 20 -30 20q-24 0 -30 -18Z" fill="#dff1ff" /><Face x={34} y={54} />
  </>,
  jelly: <>
    {[26, 38, 50, 62, 74].map((x, i) => <path key={x} d={`M${x} 56q-7 9 0 17t0 ${i % 2 ? 19 : 13}`} stroke={i % 2 ? '#ff9fd0' : '#d76fe0'} strokeWidth="5" fill="none" strokeLinecap="round" />)}
    <path d="M12 54q0 -44 38 -44t38 44q-6 8 -13 0q-6 8 -12 0q-7 8 -13 0q-6 8 -13 0q-6 8 -12 0q-7 8 -13 0Z" fill="#ffa6dc" />
    <path d="M64 13q24 10 24 41q-6 8 -13 0q4 -24 -11 -41Z" fill="#ec7cc4" /><Face y={42} />
  </>,
  puffer: <>
    <path d="M78 52q12 -4 18 -18q5 18 0 36q-6 -14 -18 -18Z" fill="#1f8fa8" />
    {[-120, -90, -60, -30, 0, 30, 150, 180, 210].map((r) => <path key={r} d="M41 24L46 10L51 24Z" fill="#1f8fa8" transform={`rotate(${r} 46 54)`} />)}
    <circle cx="46" cy="54" r="34" fill="#4cc3d9" /><path d="M14 64q32 12 64 0a34 34 0 0 1 -64 0Z" fill="#fffbe6" />
    <path d="M70 56q14 2 12 14q-10 0 -15 -7Z" fill="#1f8fa8" />
    {[[30, 32], [46, 27], [62, 32]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#1f8fa8" />)}
    <Face x={42} y={49} w={13} mood="pout" />
  </>,
  crab: <>
    <path d="M22 54Q10 46 14 34M78 54q12 -8 8 -20" stroke="#d43d2a" strokeWidth="7" fill="none" strokeLinecap="round" />
    {[14, 86].map((x) => <path key={x} d={`M${x} 34q-15 -4 -10 -20q6 0 8 8q4 -8 12 -8q6 16 -10 20Z`} fill="#ff5b45" />)}
    <path d="M26 78l-10 10M38 82l-5 11M74 78l10 10M62 82l5 11" stroke="#d43d2a" strokeWidth="5" strokeLinecap="round" />
    <ellipse cx="50" cy="62" rx="33" ry="24" fill="#ff5b45" /><path d="M64 40q19 8 19 22t-22 23q14 -20 3 -45Z" fill="#d43d2a" /><Face y={58} w={14} />
  </>,
  pearl: <>
    <path d="M10 52q2 -40 40 -42q38 2 40 42Z" fill="#b79cff" /><path d="M50 12v40M32 17l8 35M68 17l-8 35M18 32l10 20M82 32l-10 20" stroke="#8f6fe8" strokeWidth="3" />
    <path d="M10 62q4 28 40 28t40 -28Z" fill="#8f6fe8" /><ellipse cx="50" cy="60" rx="40" ry="11" fill="#5b3fb5" />
    <circle cx="50" cy="52" r="20" fill="#fff" /><path d="M58 34a20 20 0 0 1 -4 38q12 -18 4 -38Z" fill="#bff0ea" /><path d="M34 50q2 -11 12 -14" stroke="#ffc2e2" strokeWidth="4" fill="none" strokeLinecap="round" />
    <Face y={51} w={8} />
  </>,
}

export const Toy = ({ id, hidden, title }: { id: string; hidden?: boolean; title?: string }) => (
  <svg viewBox="0 0 100 100" className={hidden ? 'toy hidden-toy' : 'toy'} role={title ? 'img' : undefined} aria-label={title} aria-hidden={!title}>
    {art[id]}
  </svg>
)
