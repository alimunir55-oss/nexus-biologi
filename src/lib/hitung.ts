// Rumus-rumus inti aplikasi. Dipakai di dasbor, rekap, dan laporan.
import { KKM_DEFAULT, PREDIKAT_DEFAULT, STATUS_PRESENSI, URUTAN_STATUS } from './constants'
import type { Dataset, SemesterNama, StatusPresensi, Tingkat } from './types'

export type RekapStatus = Record<StatusPresensi, number>

export function rekapKosong(): RekapStatus {
  return { H: 0, I: 0, S: 0, A: 0, B: 0, IKS: 0 }
}

/** Persentase kehadiran = (Hadir + IKS) / total pertemuan x 100% */
export function persenHadir(r: RekapStatus): number {
  const total = URUTAN_STATUS.reduce((a, k) => a + r[k], 0)
  if (!total) return 0
  return ((r.H + r.IKS) / total) * 100
}

export function rekapPresensi(d: Dataset, semester: SemesterNama, filter?: (siswaId: string) => boolean) {
  const sesiIds = new Set(d.sesi.filter((s) => s.semester === semester).map((s) => s.id))
  const total = rekapKosong()
  const perSiswa = new Map<string, RekapStatus>()
  for (const p of d.presensi) {
    if (!sesiIds.has(p.sesiId)) continue
    if (filter && !filter(p.siswaId)) continue
    total[p.status]++
    const r = perSiswa.get(p.siswaId) ?? rekapKosong()
    r[p.status]++
    perSiswa.set(p.siswaId, r)
  }
  return { total, perSiswa }
}

export function totalBobot(d: Dataset) {
  return d.komponen.reduce((a, k) => a + k.bobot, 0)
}

/** Nilai akhir = jumlah (nilai komponen x bobot%). Kehadiran diambil dari presensi. */
export function nilaiAkhirSemua(d: Dataset, semester: SemesterNama) {
  const { perSiswa } = rekapPresensi(d, semester)
  const idx = new Map<string, number>()
  for (const n of d.nilai) if (n.semester === semester) idx.set(`${n.siswaId}|${n.komponenId}`, n.nilai)
  const hasil = new Map<string, { komponen: Record<string, number>; akhir: number | null }>()
  const bobotOk = totalBobot(d) === 100
  for (const s of d.siswa) {
    const komponen: Record<string, number> = {}
    let lengkap = true
    for (const k of d.komponen) {
      const v = k.dariPresensi ? (perSiswa.has(s.id) ? persenHadir(perSiswa.get(s.id)!) : undefined) : idx.get(`${s.id}|${k.id}`)
      if (v === undefined) lengkap = false
      else komponen[k.id] = v
    }
    const akhir = bobotOk && lengkap ? d.komponen.reduce((a, k) => a + (komponen[k.id] * k.bobot) / 100, 0) : null
    hasil.set(s.id, { komponen, akhir })
  }
  return hasil
}

export function predikat(n: number) {
  return PREDIKAT_DEFAULT.find((p) => n >= p.min) ?? PREDIKAT_DEFAULT[PREDIKAT_DEFAULT.length - 1]
}

export function tuntas(n: number, kkm = KKM_DEFAULT) {
  return n >= kkm
}

export function tingkatSiswa(d: Dataset) {
  const m = new Map<string, Tingkat>()
  const rb = new Map(d.rombel.map((r) => [r.id, r.tingkat]))
  for (const s of d.siswa) m.set(s.id, rb.get(s.rombelId)!)
  return m
}

export function format1(n: number) {
  return n.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

export { STATUS_PRESENSI }
