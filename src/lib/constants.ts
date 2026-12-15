import type { StatusPresensi } from './types'

export const STATUS_PRESENSI: Record<
  StatusPresensi,
  { label: string; singkat: string; warna: string; bg: string; wajibKet: boolean; hadir: boolean; desc: string }
> = {
  H: { label: 'Hadir', singkat: 'H', warna: '#2E8B3E', bg: '#E4F2E1', wajibKet: false, hadir: true, desc: 'Siswa mengikuti seluruh rangkaian pembelajaran.' },
  I: { label: 'Izin', singkat: 'I', warna: '#E5B533', bg: '#FCF3D6', wajibKet: true, hadir: false, desc: 'Tidak hadir dengan keterangan izin yang jelas (wajib diisi keterangannya).' },
  S: { label: 'Sakit', singkat: 'S', warna: '#E8667A', bg: '#FCE4E8', wajibKet: true, hadir: false, desc: 'Tidak hadir karena sakit (wajib diisi keterangannya).' },
  A: { label: 'Alfa', singkat: 'A', warna: '#EE8A2E', bg: '#FDEBD9', wajibKet: false, hadir: false, desc: 'Tidak hadir tanpa keterangan resmi. Dapat dikoreksi bila ada keterangan valid.' },
  B: { label: 'Bolos', singkat: 'B', warna: '#4B4F55', bg: '#E6E7E8', wajibKet: true, hadir: false, desc: 'Tidak hadir tanpa izin dan sudah dikonfirmasi tidak berada di kelas.' },
  IKS: { label: 'IKS', singkat: 'IKS', warna: '#7C5CC4', bg: '#EEE8FA', wajibKet: true, hadir: true, desc: 'Ikut Kegiatan Sekolah (lomba, pelatihan, upacara, dll), wajib diisi keterangannya.' },
}

export const URUTAN_STATUS: StatusPresensi[] = ['H', 'I', 'S', 'A', 'B', 'IKS']

// Predikat default (dapat diubah di Pengaturan pada tahap berikutnya)
export const PREDIKAT_DEFAULT = [
  { huruf: 'A', min: 90, label: 'Sangat Baik' },
  { huruf: 'B', min: 80, label: 'Baik' },
  { huruf: 'C', min: 70, label: 'Cukup' },
  { huruf: 'D', min: 0, label: 'Perlu Bimbingan' },
]
export const KKM_DEFAULT = 75
