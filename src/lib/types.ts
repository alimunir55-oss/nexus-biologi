// Tipe data inti. Nama & struktur mengikuti rancangan tabel database (Tahap 2).

export type Tingkat = 'X' | 'XI' | 'XII'
export type SemesterNama = 'Ganjil' | 'Genap'

export type StatusPresensi = 'H' | 'I' | 'S' | 'A' | 'B' | 'IKS'

export interface AcademicYear {
  id: string
  nama: string // contoh: 2026/2027
  status: 'draf' | 'aktif' | 'ditutup' | 'arsip'
}

export interface ClassGroup {
  id: string
  tahunAjaranId: string
  tingkat: Tingkat
  rombel: string // contoh: "XI IPA 1"
}

export interface Student {
  id: string
  nis: string
  nisn: string
  nama: string
  jk: 'L' | 'P'
  rombelId: string
  status: 'aktif' | 'nonaktif' | 'alumni'
}

export interface AttendanceSession {
  id: string
  rombelId: string
  semester: SemesterNama
  tanggal: string // ISO yyyy-mm-dd
  pertemuan: number
}

export interface AttendanceRecord {
  sesiId: string
  siswaId: string
  status: StatusPresensi
  keterangan?: string
}

export interface AssessmentComponent {
  id: string
  nama: string
  bobot: number // persen
  dariPresensi?: boolean // komponen kehadiran diambil otomatis dari presensi
}

export interface Score {
  siswaId: string
  komponenId: string
  semester: SemesterNama
  nilai: number
}

export interface ActivityLog {
  id: string
  waktu: string // ISO datetime
  jenis: 'presensi' | 'jurnal' | 'nilai' | 'pengaturan' | 'siswa'
  judul: string
}

export interface SchoolProfile {
  namaSekolah: string
  wilayah: string
  namaGuru: string
  sapaan: string // Bapak / Ibu
  jabatan: string
}

export interface Dataset {
  sekolah: SchoolProfile
  tahunAjaran: AcademicYear[]
  rombel: ClassGroup[]
  siswa: Student[]
  sesi: AttendanceSession[]
  presensi: AttendanceRecord[]
  komponen: AssessmentComponent[]
  nilai: Score[]
  aktivitas: ActivityLog[]
}
