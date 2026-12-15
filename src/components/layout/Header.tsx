import { Bell, ChevronDown, FlaskConical, GraduationCap, LogOut, Menu, Settings, UserCircle2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import tunas from '../../assets/ref/tunas.webp'
import { useApp } from '../../lib/app-context'
import { useAuth } from '../../lib/auth'
import { useBerkasUrl } from '../../lib/berkas'
import { supabaseSiap } from '../../lib/supabase'
import { DnaHelix } from '../ornaments'

function Pil({ icon, label, children }: { icon?: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <label className="relative flex items-center gap-2.5 rounded-2xl border border-[#E9E2D0] bg-white/90 py-1.5 pl-3 pr-9 shadow-[0_2px_8px_rgba(18,61,44,0.06)]">
      {icon}
      <span className="flex flex-col leading-tight">
        <span className="text-[12px] text-forest/70 sm:text-[13px]">{label}</span>
        {children}
      </span>
      <ChevronDown size={18} className="pointer-events-none absolute right-3" />
    </label>
  )
}

export function Header({ onMenu }: { onMenu: () => void }) {
  const { data, tahunAjaranId, setTahunAjaranId, semester, setSemester, mode, setMode, sekolahDb } = useApp()
  const { profil, keluar } = useAuth()
  const logo = useBerkasUrl('profil', sekolahDb?.logo_path)
  const foto = useBerkasUrl('profil', profil?.foto_path)
  const [menu, setMenu] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const f = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setMenu(false) }
    document.addEventListener('mousedown', f)
    return () => document.removeEventListener('mousedown', f)
  }, [])

  return (
    <header className="sticky top-0 z-20 border-b border-[#ECE5D3] bg-[#FAF7EF]/95 backdrop-blur">
      <div className="relative flex items-center gap-3 px-3 py-2.5 lg:px-5">
        <DnaHelix className="pointer-events-none absolute left-[44%] top-0 hidden h-16 w-72 xl:block" opacity={0.3} />
        <button onClick={onMenu} className="grid h-11 w-11 place-items-center rounded-xl hover:bg-cream" aria-label="Menu">
          <Menu size={28} strokeWidth={1.8} />
        </button>
        <img src={logo ?? tunas} alt="" className="pudar-tepi hidden h-12 w-12 shrink-0 object-contain mix-blend-multiply sm:block" />
        <div className="hidden min-w-0 sm:block">
          <div className="truncate font-serif text-lg font-bold leading-tight lg:text-[22px]">{data.sekolah.namaSekolah}</div>
          <div className="truncate text-sm text-forest/80 lg:text-base">{data.sekolah.wilayah}</div>
        </div>

        <div className="ml-auto flex items-center gap-2 lg:gap-3">
          {mode === 'demo' && (
            <button onClick={() => setMode('asli')} title={supabaseSiap ? 'Kembali ke data asli' : 'Data di layar adalah contoh'}
              className="hidden items-center gap-1.5 rounded-full bg-gold/25 px-3 py-1.5 text-xs font-bold text-forest md:flex">
              <FlaskConical size={14} /> DATA DEMO
            </button>
          )}
          <Pil icon={<GraduationCap size={30} strokeWidth={1.6} className="hidden text-deep md:block" />} label="Tahun Ajaran">
            <select className="appearance-none bg-transparent text-[15px] font-bold focus:outline-none lg:text-lg" value={tahunAjaranId} onChange={(e) => setTahunAjaranId(e.target.value)}>
              {data.tahunAjaran.map((t) => <option key={t.id} value={t.id}>{t.nama}</option>)}
            </select>
          </Pil>
          <Pil label="Semester">
            <select className="appearance-none bg-transparent text-[15px] font-bold focus:outline-none lg:text-lg" value={semester} onChange={(e) => setSemester(e.target.value as 'Ganjil' | 'Genap')}>
              <option>Ganjil</option>
              <option>Genap</option>
            </select>
          </Pil>
          <button className="relative hidden h-11 w-11 place-items-center rounded-full hover:bg-cream sm:grid" aria-label="Notifikasi">
            <Bell size={26} strokeWidth={1.7} />
            <span className="absolute right-2.5 top-2 h-2.5 w-2.5 rounded-full border-2 border-[#FAF7EF] bg-[#F5A524]" />
          </button>
          <div ref={ref} className="relative hidden border-l border-[#E9E2D0] pl-3 lg:block">
            <button onClick={() => setMenu(!menu)} className="flex items-center gap-3 rounded-xl py-1 pr-1 text-left">
              {foto ? <img src={foto} alt="" className="h-12 w-12 rounded-full object-cover ring-2 ring-white" /> : <UserCircle2 size={48} className="text-deep" strokeWidth={1.2} />}
              <span className="leading-tight">
                <span className="block text-[17px] font-bold">{data.sekolah.namaGuru}</span>
                <span className="block text-sm text-forest/75">{data.sekolah.jabatan}</span>
              </span>
              <ChevronDown size={20} />
            </button>
            {menu && (
              <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-cream bg-white shadow-lg">
                <Link to="/pengaturan" onClick={() => setMenu(false)} className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-ivory"><Settings size={16} /> Pengaturan</Link>
                <button onClick={() => { setMode(mode === 'demo' ? 'asli' : 'demo'); setMenu(false) }} className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm hover:bg-ivory">
                  <FlaskConical size={16} /> {mode === 'demo' ? 'Matikan data demo' : 'Coba data demo'}
                </button>
                {supabaseSiap && <button onClick={keluar} className="flex w-full items-center gap-2 border-t border-cream px-4 py-3 text-left text-sm hover:bg-ivory"><LogOut size={16} /> Keluar</button>}
              </div>
            )}
          </div>
        </div>
      </div>
      {mode === 'demo' && <div className="bg-gold/20 px-4 py-1 text-center text-[11px] font-semibold md:hidden">DATA DEMO: angka di layar adalah contoh</div>}
      {mode === 'asli' && !supabaseSiap && <div className="bg-cream px-4 py-1 text-center text-xs">Database belum tersambung, data masih kosong. <button className="underline" onClick={() => setMode('demo')}>Lihat data demo</button></div>}
    </header>
  )
}
