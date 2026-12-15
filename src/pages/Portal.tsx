import { KeyRound } from 'lucide-react'
import { useState } from 'react'
import { DnaHelix, LogoMark, Sprig } from '../components/ornaments'

export default function Portal() {
  const [pesan, setPesan] = useState('')
  return (
    <div className="relative grid min-h-full place-items-center overflow-hidden bg-gradient-to-br from-forest via-deep to-forest p-4">
      <DnaHelix className="pointer-events-none absolute -left-20 top-10 w-[700px] rotate-[-15deg]" opacity={0.25} />
      <Sprig className="pointer-events-none absolute -bottom-4 right-0 w-48 opacity-60" />
      <div className="card relative w-full max-w-md p-8 text-center">
        <LogoMark className="mx-auto h-20 w-16" />
        <h1 className="mt-2 font-serif text-3xl font-bold">Portal Siswa</h1>
        <p className="text-sm text-forest/70">Nexus Biologi · SMA Swasta Bina Bangsa-01</p>
        <form className="mt-6 space-y-3 text-left" onSubmit={(e) => { e.preventDefault(); setPesan('Portal siswa mulai berfungsi pada Tahap 5 (jurnal) dan Tahap 6 (nilai).') }}>
          <label className="block text-sm font-semibold">Kode akses</label>
          <div className="flex items-center gap-2 rounded-xl border border-cream bg-white px-3">
            <KeyRound size={18} className="text-deep" />
            <input className="min-h-[44px] flex-1 bg-transparent text-sm focus:outline-none" placeholder="Masukkan kode dari guru" />
          </div>
          <button className="btn-primary w-full">Masuk</button>
          {pesan && <p className="rounded-xl bg-gold/15 p-3 text-sm">{pesan}</p>}
        </form>
        <p className="mt-4 text-xs text-forest/60">Portal hanya untuk membaca jurnal, nilai, dan kehadiran pribadi.</p>
      </div>
    </div>
  )
}
