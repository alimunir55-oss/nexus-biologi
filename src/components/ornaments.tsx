// Ornamen botani & biologi digambar dengan SVG (ringan, tajam di semua layar).

export function DnaHelix({ className = '', opacity = 1 }: { className?: string; opacity?: number }) {
  const n = 16
  const rungs = Array.from({ length: n }, (_, i) => {
    const x = 20 + i * 30
    const a = Math.sin((i / n) * Math.PI * 3)
    return { x, y1: 60 - a * 38, y2: 60 + a * 38, a }
  })
  const path = (sign: 1 | -1) =>
    rungs.map((r, i) => `${i ? 'L' : 'M'}${r.x},${sign === 1 ? r.y1 : r.y2}`).join(' ')
  return (
    <svg viewBox="0 0 500 120" className={className} style={{ opacity }} aria-hidden>
      <defs>
        <linearGradient id="dnaG" x1="0" x2="1">
          <stop offset="0" stopColor="#E8D49A" stopOpacity="0.2" />
          <stop offset="0.5" stopColor="#C9A44C" />
          <stop offset="1" stopColor="#E8D49A" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      {rungs.map((r, i) => (
        <g key={i}>
          <line x1={r.x} x2={r.x} y1={r.y1} y2={r.y2} stroke="#C9A44C" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />
          <circle cx={r.x} cy={r.y1} r={5 + r.a * 1.5} fill="#E8D49A" fillOpacity={0.8} />
          <circle cx={r.x} cy={r.y2} r={5 - r.a * 1.5} fill="#C9A44C" fillOpacity={0.6} />
        </g>
      ))}
      <path d={path(1)} fill="none" stroke="url(#dnaG)" strokeWidth={4} strokeLinejoin="round" />
      <path d={path(-1)} fill="none" stroke="url(#dnaG)" strokeWidth={4} strokeLinejoin="round" />
    </svg>
  )
}

export function Leaf({ className = '', color = '#6E9F46', rotate = 0 }: { className?: string; color?: string; rotate?: number }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={{ transform: `rotate(${rotate}deg)` }} aria-hidden>
      <path d="M50 95 C 15 70, 10 30, 50 5 C 90 30, 85 70, 50 95 Z" fill={color} />
      <path d="M50 92 L50 12" stroke="#fff" strokeOpacity={0.45} strokeWidth={2} />
      {[25, 40, 55, 70].map((y) => (
        <g key={y} stroke="#fff" strokeOpacity={0.3} strokeWidth={1.5}>
          <path d={`M50 ${y + 8} Q 38 ${y + 2} 30 ${y - 4}`} fill="none" />
          <path d={`M50 ${y + 8} Q 62 ${y + 2} 70 ${y - 4}`} fill="none" />
        </g>
      ))}
    </svg>
  )
}

export function Sprig({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <path d="M60 115 C 58 80, 62 50, 70 20" stroke="#4E7F31" strokeWidth={3} fill="none" strokeLinecap="round" />
      <g transform="translate(18 30) rotate(-35 30 30)"><path d="M30 60 C 5 45, 5 15, 30 0 C 55 15, 55 45, 30 60Z" fill="#6E9F46" /></g>
      <g transform="translate(62 18) rotate(35 30 30)"><path d="M30 60 C 5 45, 5 15, 30 0 C 55 15, 55 45, 30 60Z" fill="#8DBA5C" /></g>
      <g transform="translate(46 -4) scale(.7)"><path d="M30 60 C 5 45, 5 15, 30 0 C 55 15, 55 45, 30 60Z" fill="#9CC56B" /></g>
    </svg>
  )
}

export function Microscope({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 160" className={className} aria-hidden>
      <ellipse cx="62" cy="150" rx="48" ry="7" fill="#000" opacity=".18" />
      <rect x="20" y="136" width="84" height="12" rx="5" fill="#F3EEE2" />
      <path d="M70 136 C 92 120, 96 80, 74 58" stroke="#F3EEE2" strokeWidth="14" fill="none" strokeLinecap="round" />
      <rect x="30" y="98" width="56" height="7" rx="3" fill="#2B2B2B" />
      <g transform="rotate(-28 55 50)">
        <rect x="44" y="14" width="20" height="62" rx="5" fill="#F6F2E8" />
        <rect x="47" y="4" width="14" height="14" rx="3" fill="#2B2B2B" />
        <rect x="48" y="76" width="12" height="14" rx="2" fill="#3A3A3A" />
      </g>
      <circle cx="84" cy="84" r="8" fill="#2B2B2B" />
      <circle cx="84" cy="84" r="3.5" fill="#C9A44C" />
    </svg>
  )
}

export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 80" className={className} aria-hidden>
      <path d="M20 8 C 46 22, 46 40, 22 54 S 18 74, 34 76" stroke="#C9A44C" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M44 8 C 18 22, 18 40, 42 54 S 46 74, 30 76" stroke="#E8D49A" strokeWidth={4} fill="none" strokeLinecap="round" />
      {[18, 28, 46, 62].map((y) => <line key={y} x1={24} x2={40} y1={y} y2={y} stroke="#C9A44C" strokeOpacity={0.7} strokeWidth={2.5} strokeLinecap="round" />)}
      <path d="M32 6 C 26 -2, 40 -6, 46 2 C 42 8, 36 8, 32 6Z" fill="#8DBA5C" />
      <path d="M32 6 C 30 -4, 18 -4, 16 4 C 22 9, 28 8, 32 6Z" fill="#6E9F46" />
    </svg>
  )
}
