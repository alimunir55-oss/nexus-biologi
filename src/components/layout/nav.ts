import { BarChart3, BookOpen, CalendarCheck, CalendarRange, ClipboardList, Home, Settings, Users, type LucideIcon } from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  anak?: { label: string; to: string }[]
}

export const NAV: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: Home },
  { label: 'Data Siswa', to: '/siswa', icon: Users },
  { label: 'Presensi', to: '/presensi', icon: CalendarCheck, anak: [
    { label: 'Input Presensi', to: '/presensi' },
    { label: 'Rekap Presensi', to: '/presensi/rekap' },
  ] },
  { label: 'Jurnal Pembelajaran', to: '/jurnal', icon: BookOpen },
  { label: 'Penilaian', to: '/penilaian', icon: BarChart3, anak: [
    { label: 'Input Nilai', to: '/penilaian' },
    { label: 'Komponen & Bobot', to: '/penilaian/bobot' },
    { label: 'Nilai Akhir', to: '/penilaian/akhir' },
  ] },
  { label: 'Laporan & Rekap', to: '/laporan', icon: ClipboardList },
  { label: 'Tahun Ajaran', to: '/tahun-ajaran', icon: CalendarRange },
  { label: 'Pengaturan', to: '/pengaturan', icon: Settings },
]
