// DATA DEMO — hanya untuk mencoba tampilan. Terpisah dari data asli dan
// tidak akan pernah tercampur: mode demo menyala jelas di header.
import type { Dataset, StatusPresensi, Student, Tingkat } from './types'

// Pembangkit angka acak yang selalu sama hasilnya (agar demo konsisten)
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

const DEPAN = ['Ahmad', 'Aisyah', 'Bima', 'Citra', 'Dedi', 'Dewi', 'Fajar', 'Gita', 'Hendra', 'Intan', 'Joko', 'Kirana', 'Lukman', 'Maya', 'Nanda', 'Putri', 'Rizky', 'Salsa', 'Taufik', 'Wulan', 'Yusuf', 'Zahra', 'Bayu', 'Dina', 'Eka', 'Fitri', 'Galih', 'Hana', 'Irfan', 'Laras']
const BELAKANG = ['Fauzi', 'Rahma', 'Pratama', 'Lestari', 'Kurniawan', 'Anggraini', 'Maulana', 'Puspita', 'Saputra', 'Nurhaliza', 'Santoso', 'Wijaya', 'Hidayat', 'Permata', 'Ramadhan', 'Safitri', 'Nugroho', 'Utami']

const ROMBEL: { tingkat: Tingkat; nama: string }[] = [
  { tingkat: 'X', nama: 'X-1' }, { tingkat: 'X', nama: 'X-2' }, { tingkat: 'X', nama: 'X-3' },
  { tingkat: 'XI', nama: 'XI IPA 1' }, { tingkat: 'XI', nama: 'XI IPA 2' }, { tingkat: 'XI', nama: 'XI IPA 3' },
  { tingkat: 'XII', nama: 'XII IPA 1' }, { tingkat: 'XII', nama: 'XII IPA 2' }, { tingkat: 'XII', nama: 'XII IPA 3' },
]

export function buatDataDemo(): Dataset {
  const r = rng(2026)
  const ta = 'ta-2026'
  const rombel = ROMBEL.map((x, i) => ({ id: `rb-${i + 1}`, tahunAjaranId: ta, tingkat: x.tingkat, rombel: x.nama }))

  const siswa: Student[] = []
  let no = 1
  rombel.forEach((rb, ri) => {
    const jumlah = 33 + Math.floor(r() * 4) + (ri === 0 ? 1 : 0)
    for (let k = 0; k < jumlah; k++) {
      const p = r() < 0.52
      siswa.push({
        id: `sw-${no}`,
        nis: String(26000 + no),
        nisn: String(9000000000 + Math.floor(r() * 99999999)),
        nama: `${DEPAN[Math.floor(r() * DEPAN.length)]} ${BELAKANG[Math.floor(r() * BELAKANG.length)]}`,
        jk: p ? 'P' : 'L',
        rombelId: rb.id,
        status: 'aktif',
      })
      no++
    }
  })

  // 15 pertemuan semester ganjil, mingguan sejak 14 Juli 2026
  const sesi = []
  const presensi = []
  const mulai = new Date('2026-07-14T00:00:00')
  const distribusi: [StatusPresensi, number][] = [['H', 0.958], ['I', 0.015], ['S', 0.012], ['A', 0.005], ['B', 0.002], ['IKS', 0.008]]
  const KET: Partial<Record<StatusPresensi, string>> = {
    I: 'Izin keperluan keluarga', S: 'Sakit demam, istirahat di rumah', B: 'Dikonfirmasi berada di kantin saat jam pelajaran', IKS: 'Mengikuti Olimpiade Biologi tingkat Kabupaten',
  }
  for (const rb of rombel) {
    for (let p = 1; p <= 15; p++) {
      const t = new Date(mulai)
      t.setDate(t.getDate() + (p - 1) * 7 + (Number(rb.id.split('-')[1]) % 4))
      const id = `ss-${rb.id}-${p}`
      sesi.push({ id, rombelId: rb.id, semester: 'Ganjil' as const, tanggal: t.toISOString().slice(0, 10), pertemuan: p })
      for (const s of siswa.filter((x) => x.rombelId === rb.id)) {
        let x = r(), status: StatusPresensi = 'H'
        for (const [st, pr] of distribusi) { if (x < pr) { status = st; break } x -= pr }
        presensi.push({ sesiId: id, siswaId: s.id, status, keterangan: KET[status] })
      }
    }
  }

  const komponen = [
    { id: 'k-tugas', nama: 'Tugas', bobot: 20 },
    { id: 'k-uh', nama: 'Ulangan Harian', bobot: 30 },
    { id: 'k-sas', nama: 'SAS', bobot: 30 },
    { id: 'k-hadir', nama: 'Kehadiran', bobot: 20, dariPresensi: true },
  ]
  const dasar: Record<Tingkat, number> = { X: 82, XI: 84, XII: 83 }
  const nilai = []
  for (const s of siswa) {
    const tk = rombel.find((x) => x.id === s.rombelId)!.tingkat
    const bakat = (r() - 0.5) * 22
    for (const k of komponen.filter((k) => !k.dariPresensi)) {
      const geser = k.id === 'k-tugas' ? 4 : k.id === 'k-uh' ? 1 : 0
      const v = Math.round(Math.max(45, Math.min(100, dasar[tk] + geser + bakat + (r() - 0.5) * 10)))
      nilai.push({ siswaId: s.id, komponenId: k.id, semester: 'Ganjil' as const, nilai: v })
    }
  }

  const aktivitas = [
    { id: 'a1', waktu: '2026-12-15T07:45:00', jenis: 'presensi' as const, judul: 'Presensi diinput – Kelas XI IPA 1' },
    { id: 'a2', waktu: '2026-12-14T16:20:00', jenis: 'jurnal' as const, judul: 'Jurnal ditambahkan – Metabolisme' },
    { id: 'a3', waktu: '2026-12-14T14:05:00', jenis: 'nilai' as const, judul: 'Nilai UH diperbarui – Kelas X-2' },
    { id: 'a4', waktu: '2026-12-14T09:10:00', jenis: 'pengaturan' as const, judul: 'Pengaturan bobot nilai diubah' },
  ]

  return {
    sekolah: { namaSekolah: 'SMA Swasta Bina Bangsa-01', wilayah: 'Kotawaringin Timur', namaGuru: 'Nama Guru (contoh)', sapaan: 'Bapak/Ibu', jabatan: 'Guru Biologi' },
    tahunAjaran: [{ id: ta, nama: '2026/2027', status: 'aktif' }],
    rombel, siswa, sesi, presensi, komponen, nilai, aktivitas,
  }
}

// Data kosong untuk mode asli (akan diisi dari database pada Tahap 2)
export function dataKosong(): Dataset {
  return {
    sekolah: { namaSekolah: 'SMA Swasta Bina Bangsa-01', wilayah: 'Kotawaringin Timur', namaGuru: 'Nama Guru', sapaan: 'Bapak/Ibu', jabatan: 'Guru Biologi' },
    tahunAjaran: [{ id: 'ta-2026', nama: '2026/2027', status: 'aktif' }],
    rombel: [], siswa: [], sesi: [], presensi: [],
    komponen: [
      { id: 'k-tugas', nama: 'Tugas', bobot: 20 },
      { id: 'k-uh', nama: 'Ulangan Harian', bobot: 30 },
      { id: 'k-sas', nama: 'SAS', bobot: 30 },
      { id: 'k-hadir', nama: 'Kehadiran', bobot: 20, dariPresensi: true },
    ],
    nilai: [], aktivitas: [],
  }
}
