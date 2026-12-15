import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth } from './auth'
import { buatDataDemo, dataKosong } from './demo-data'
import { supabase, supabaseSiap } from './supabase'
import type { AcademicYear, Dataset, SemesterNama } from './types'

type Mode = 'demo' | 'asli'

export interface SekolahDb {
  nama_sekolah: string
  npsn: string | null
  alamat: string | null
  kabupaten: string
  provinsi: string
  kepala_sekolah: string | null
  nip_kepala_sekolah: string | null
  logo_path: string | null
  mata_pelajaran: string
  kkm: number
}

interface AppState {
  mode: Mode
  setMode: (m: Mode) => void
  data: Dataset
  sekolahDb: SekolahDb | null
  tahunAjaranId: string
  setTahunAjaranId: (id: string) => void
  semester: SemesterNama
  setSemester: (s: SemesterNama) => void
  muatUlang: () => Promise<void>
}

const Ctx = createContext<AppState | null>(null)

function bacaMode(): Mode {
  try {
    const m = localStorage.getItem('nb-mode') as Mode | null
    if (m) return m
  } catch { /* penyimpanan browser tidak tersedia */ }
  return supabaseSiap ? 'asli' : 'demo'
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { profil } = useAuth()
  const [mode, setMode] = useState<Mode>(bacaMode)
  const [semester, setSemester] = useState<SemesterNama>('Ganjil')
  const [sekolahDb, setSekolahDb] = useState<SekolahDb | null>(null)
  const [tahunDb, setTahunDb] = useState<AcademicYear[] | null>(null)

  const muatUlang = useCallback(async () => {
    if (!supabase || profil?.peran !== 'guru') return
    const [s, t, sm] = await Promise.all([
      supabase.from('school_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('academic_years').select('id, nama, status').order('nama', { ascending: false }),
      supabase.from('semesters').select('nama, aktif').eq('aktif', true).maybeSingle(),
    ])
    if (s.data) setSekolahDb(s.data as SekolahDb)
    if (t.data) setTahunDb(t.data as AcademicYear[])
    if (sm.data) setSemester((sm.data as { nama: SemesterNama }).nama)
  }, [profil?.peran])

  useEffect(() => { muatUlang() }, [muatUlang])

  const data = useMemo<Dataset>(() => {
    if (mode === 'demo') return buatDataDemo()
    const d = dataKosong()
    if (sekolahDb) {
      d.sekolah.namaSekolah = sekolahDb.nama_sekolah
      d.sekolah.wilayah = sekolahDb.kabupaten
    }
    if (profil) {
      d.sekolah.namaGuru = [profil.nama_lengkap || 'Guru', profil.gelar].filter(Boolean).join(', ')
      d.sekolah.sapaan = profil.sapaan
      d.sekolah.jabatan = profil.jabatan
    }
    if (tahunDb?.length) d.tahunAjaran = tahunDb
    return d
  }, [mode, sekolahDb, tahunDb, profil])

  const [tahunAjaranId, setTahunAjaranId] = useState('')
  useEffect(() => {
    if (!data.tahunAjaran.some((t) => t.id === tahunAjaranId)) {
      setTahunAjaranId((data.tahunAjaran.find((t) => t.status === 'aktif') ?? data.tahunAjaran[0]).id)
    }
  }, [data.tahunAjaran, tahunAjaranId])

  useEffect(() => {
    try { localStorage.setItem('nb-mode', mode) } catch { /* abaikan */ }
  }, [mode])

  return (
    <Ctx.Provider value={{ mode, setMode, data, sekolahDb, tahunAjaranId, setTahunAjaranId, semester, setSemester, muatUlang }}>
      {children}
    </Ctx.Provider>
  )
}

export function useApp() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApp harus dipakai di dalam AppProvider')
  return c
}
