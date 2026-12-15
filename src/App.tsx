import { BarChart3, BookOpen, CalendarCheck, CalendarRange, ClipboardList, PieChart, Settings, Sliders, Users } from 'lucide-react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { Gerbang } from './components/layout/Gerbang'
import { ToastProvider } from './components/ui/Toast'
import { AuthProvider } from './lib/auth'
import Pengaturan from './pages/Pengaturan'
import { AppProvider } from './lib/app-context'
import Dashboard from './pages/Dashboard'
import Placeholder from './pages/Placeholder'
import Portal from './pages/Portal'

export default function App() {
  return (
    <AuthProvider>
    <AppProvider>
    <ToastProvider>
      <HashRouter>
        <Routes>
          <Route path="/portal" element={<Portal />} />
          <Route element={<Gerbang><AppLayout /></Gerbang>}>
            <Route index element={<Dashboard />} />
            <Route path="siswa" element={<Placeholder icon={Users} judul="Data Siswa" sub="Kelola identitas, kelas, rombel, dan status siswa." tahap={3}
              fitur={['Tambah, edit, hapus (arsip) siswa', 'Cari nama / NIS / NISN', 'Filter kelas, rombel, tahun ajaran', 'Import & export Excel / CSV', 'Pindah kelas & naik tingkat', 'Nonaktifkan siswa']} />} />
            <Route path="presensi" element={<Placeholder icon={CalendarCheck} judul="Presensi Kelas" sub="Input, ubah, dan kelola kehadiran siswa setiap pertemuan." tahap={4}
              fitur={['Enam status: Hadir, Izin, Sakit, Alfa, Bolos, IKS', 'Keterangan wajib untuk Izin, Sakit, Bolos, IKS', 'Lampiran surat / dokumentasi', 'Salin presensi pertemuan sebelumnya', 'Riwayat perubahan', 'Cegah presensi ganda']} />} />
            <Route path="presensi/rekap" element={<Placeholder icon={PieChart} judul="Rekap Presensi" sub="Rekap harian, mingguan, bulanan, dan semester." tahap={4}
              fitur={['Kehadiran = (Hadir + IKS) / total pertemuan', 'Diagram lingkaran & grafik bulanan', 'Detail & riwayat keterangan per siswa', 'Export Excel & PDF']} />} />
            <Route path="jurnal" element={<Placeholder icon={BookOpen} judul="Jurnal Pembelajaran" sub="Catat kegiatan pembelajaran setiap pertemuan." tahap={5}
              fitur={['Materi, tujuan, model, metode, aktivitas', 'Refleksi & tindak lanjut', 'Upload beberapa foto dokumentasi', 'Publikasikan ke portal siswa', 'Export PDF']} />} />
            <Route path="penilaian" element={<Placeholder icon={ClipboardList} judul="Input Nilai" sub="Tabel nilai yang bisa diedit langsung." tahap={6}
              fitur={['Input & edit nilai langsung di tabel', 'Import & export Excel', 'Filter kelas, semester, jenis penilaian', 'Riwayat perubahan nilai']} />} />
            <Route path="penilaian/bobot" element={<Placeholder icon={Sliders} judul="Komponen & Bobot" sub="Atur komponen penilaian dan bobotnya." tahap={6}
              fitur={['Default: Tugas 20%, UH 30%, SAS 30%, Kehadiran 20%', 'Tambah / ubah / hapus komponen', 'Bobot berbeda per kelas atau semester', 'Total bobot wajib 100%', 'Riwayat perubahan bobot']} />} />
            <Route path="penilaian/akhir" element={<Placeholder icon={BarChart3} judul="Nilai Akhir" sub="Perhitungan otomatis, KKM, predikat, dan publikasi." tahap={6}
              fitur={['Nilai akhir otomatis', 'Status Tuntas / Belum Tuntas', 'Statistik kelas & distribusi predikat', 'Publikasi nilai ke portal siswa']} />} />
            <Route path="laporan" element={<Placeholder icon={ClipboardList} judul="Laporan & Rekap" sub="Pusat laporan akademik." tahap={7}
              fitur={['Rekap nilai, presensi, jurnal', 'Laporan individu siswa', 'Analisis capaian & ketuntasan', 'Laporan remedial', 'Export Excel, PDF, Word']} />} />
            <Route path="tahun-ajaran" element={<Placeholder icon={CalendarRange} judul="Tahun Ajaran & Arsip" sub="Kelola tahun ajaran, semester, dan kenaikan kelas." tahap={3}
              fitur={['Tambah / aktifkan / tutup / arsipkan tahun ajaran', 'Atur semester & tanggal periode', 'Kenaikan kelas X → XI → XII → Alumni', 'Data lama tetap tersimpan']} />} />
            <Route path="pengaturan" element={<Pengaturan />} />
            <Route path="*" element={<Placeholder icon={Settings} judul="Halaman tidak ditemukan" sub="Silakan pilih menu di sebelah kiri." tahap={1} fitur={[]} />} />
          </Route>
        </Routes>
      </HashRouter>
    </ToastProvider>
    </AppProvider>
    </AuthProvider>
  )
}
