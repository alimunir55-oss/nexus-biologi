# Nexus Biologi

Sistem Manajemen Pembelajaran Biologi SMA (SMA Swasta Bina Bangsa-01).

Teknologi: React + TypeScript + Vite, Tailwind CSS, Recharts, lucide-react.
Database (mulai Tahap 2): Supabase (PostgreSQL, Auth, Storage).

## Menjalankan di komputer
```
npm install
npm run dev      # buka http://localhost:5173
npm run build    # hasil siap unggah ada di folder dist/
```

## Status tahap
- [x] Tahap 1: desain, struktur, sidebar & navigasi, dasbor (mode demo)
- [~] Tahap 2: database, login guru, RLS, profil sekolah (kode selesai, menunggu Supabase)
- [ ] Tahap 3: data siswa, kelas & rombel, tahun ajaran
- [ ] Tahap 4: presensi 6 status + keterangan + lampiran + rekap
- [ ] Tahap 5: jurnal + portal jurnal siswa
- [ ] Tahap 6: penilaian, bobot, nilai akhir, portal nilai siswa
- [ ] Tahap 7: laporan, grafik, export Excel/PDF
- [ ] Tahap 8: backup/restore, uji keamanan, optimasi HP, deployment

## Struktur
- `src/lib/` tipe data, rumus (kehadiran = (H + IKS) / total; nilai akhir = Σ nilai × bobot%), data demo terpisah
- `src/components/` tata letak (sidebar, header) dan komponen UI
- `src/pages/` halaman per modul

## Database (Supabase)
1. Buka Supabase → SQL Editor → New query.
2. Tempel isi `supabase/migrations/0001_skema_awal.sql`, klik Run.
3. Isi `.env.local` (lihat `.env.example`) dengan Project URL dan publishable/anon key.
4. Akun pertama yang mendaftar lewat aplikasi otomatis menjadi guru (admin utama).
   Setelah itu matikan pendaftaran umum: Authentication → Sign In / Providers → nonaktifkan "Allow new users to sign up".

Uji keamanan lokal: `sh supabase/test/jalankan.sh` (butuh PostgreSQL di port 5433).
