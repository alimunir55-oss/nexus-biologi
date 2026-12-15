-- =====================================================================
-- NEXUS BIOLOGI — Skema database awal (Tahap 2)
-- Jalankan sekali di Supabase: menu SQL Editor → New query → tempel → Run.
-- Aman dijalankan ulang pada proyek kosong saja.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tipe data ------------------------------------------------
create type public.tingkat_kelas as enum ('X', 'XI', 'XII');
create type public.status_presensi as enum ('H', 'I', 'S', 'A', 'B', 'IKS');
create type public.status_tahun as enum ('draf', 'aktif', 'ditutup', 'arsip');
create type public.status_siswa as enum ('aktif', 'nonaktif', 'pindah', 'alumni');
create type public.peran_pengguna as enum ('guru', 'menunggu');

-- Kolom updated_at otomatis
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------- 1. profiles ----------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nama_lengkap text not null default '',
  gelar text,
  nip text,
  sapaan text not null default 'Bapak/Ibu',
  jabatan text not null default 'Guru Biologi',
  foto_path text,
  peran public.peran_pengguna not null default 'menunggu',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Guru = akun yang sudah disetujui sebagai pengelola
create or replace function public.is_guru() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and peran = 'guru')
$$;

-- Akun PERTAMA yang mendaftar otomatis menjadi guru (admin utama).
-- Akun berikutnya berstatus "menunggu" dan tidak punya akses sampai disetujui.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nama_lengkap, peran)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nama_lengkap', ''),
    case when exists (select 1 from public.profiles where peran = 'guru') then 'menunggu'::public.peran_pengguna else 'guru'::public.peran_pengguna end
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- 2. school_settings (satu baris) --------------------------
create table public.school_settings (
  id smallint primary key default 1 check (id = 1),
  nama_sekolah text not null default 'SMA Swasta Bina Bangsa-01',
  npsn text,
  alamat text,
  kabupaten text not null default 'Kotawaringin Timur',
  provinsi text not null default 'Kalimantan Tengah',
  kepala_sekolah text,
  nip_kepala_sekolah text,
  logo_path text,
  mata_pelajaran text not null default 'Biologi',
  kkm numeric(5, 2) not null default 75 check (kkm between 0 and 100),
  pembulatan smallint not null default 0 check (pembulatan between 0 and 2),
  predikat jsonb not null default '[{"huruf":"A","min":90,"label":"Sangat Baik"},{"huruf":"B","min":80,"label":"Baik"},{"huruf":"C","min":70,"label":"Cukup"},{"huruf":"D","min":0,"label":"Perlu Bimbingan"}]',
  updated_at timestamptz not null default now()
);
insert into public.school_settings (id) values (1);

-- ---------- 3. academic_years ----------------------------------------
create table public.academic_years (
  id uuid primary key default gen_random_uuid(),
  nama text not null unique check (nama ~ '^\d{4}/\d{4}$'),
  tanggal_mulai date,
  tanggal_selesai date,
  status public.status_tahun not null default 'draf',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (tanggal_selesai is null or tanggal_mulai is null or tanggal_selesai > tanggal_mulai)
);
-- Hanya satu tahun ajaran yang boleh aktif
create unique index academic_years_satu_aktif on public.academic_years ((true)) where status = 'aktif';

-- ---------- 4. semesters ---------------------------------------------
create table public.semesters (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years (id) on delete restrict,
  nama text not null check (nama in ('Ganjil', 'Genap')),
  tanggal_mulai date,
  tanggal_selesai date,
  aktif boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (academic_year_id, nama)
);

-- ---------- 5. classes (tingkat) -------------------------------------
create table public.classes (
  id uuid primary key default gen_random_uuid(),
  tingkat public.tingkat_kelas not null unique,
  urutan smallint not null
);
insert into public.classes (tingkat, urutan) values ('X', 1), ('XI', 2), ('XII', 3);

-- ---------- 6. class_groups (rombel per tahun) -----------------------
create table public.class_groups (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years (id) on delete restrict,
  class_id uuid not null references public.classes (id) on delete restrict,
  nama text not null, -- contoh: XI IPA 1
  wali_kelas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (academic_year_id, nama)
);
create index on public.class_groups (class_id);

-- ---------- 7. students (identitas tetap lintas tahun) ---------------
create table public.students (
  id uuid primary key default gen_random_uuid(),
  nis text not null unique,
  nisn text unique check (nisn is null or nisn ~ '^\d{10}$'),
  nama_lengkap text not null,
  jenis_kelamin char(1) not null check (jenis_kelamin in ('L', 'P')),
  tempat_lahir text,
  tanggal_lahir date,
  status public.status_siswa not null default 'aktif',
  keterangan text,
  deleted_at timestamptz, -- soft delete: data riwayat tetap ada
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index students_nama_idx on public.students (lower(nama_lengkap));

-- ---------- 8. student_enrollments (siswa di rombel pada tahun X) ----
create table public.student_enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete restrict,
  academic_year_id uuid not null references public.academic_years (id) on delete restrict,
  class_group_id uuid not null references public.class_groups (id) on delete restrict,
  no_absen smallint,
  status text not null default 'aktif' check (status in ('aktif', 'naik', 'tinggal', 'pindah', 'lulus', 'nonaktif')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, academic_year_id)
);
create index on public.student_enrollments (class_group_id);

-- ---------- 9. attendance_sessions (satu pertemuan) ------------------
create table public.attendance_sessions (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters (id) on delete restrict,
  class_group_id uuid not null references public.class_groups (id) on delete restrict,
  tanggal date not null,
  pertemuan_ke smallint not null check (pertemuan_ke > 0),
  catatan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (class_group_id, tanggal, pertemuan_ke)
);
create index on public.attendance_sessions (semester_id, class_group_id);

-- ---------- 10. attendance_records -----------------------------------
create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.attendance_sessions (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete restrict,
  status public.status_presensi not null default 'H',
  keterangan text,
  hasil_konfirmasi text, -- khusus Bolos
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Tidak boleh dua presensi untuk siswa yang sama pada pertemuan yang sama
  unique (session_id, student_id),
  -- Izin, Sakit, Bolos, IKS wajib berketerangan
  constraint keterangan_wajib check (
    status in ('H', 'A') or length(btrim(coalesce(keterangan, ''))) > 0
  )
);
create index on public.attendance_records (student_id);

-- Riwayat perubahan status/keterangan presensi
create table public.attendance_record_history (
  id bigint generated always as identity primary key,
  record_id uuid not null references public.attendance_records (id) on delete cascade,
  status_lama public.status_presensi,
  status_baru public.status_presensi,
  keterangan_lama text,
  keterangan_baru text,
  diubah_oleh uuid,
  diubah_pada timestamptz not null default now()
);
create index on public.attendance_record_history (record_id);

create or replace function public.log_attendance_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status or new.keterangan is distinct from old.keterangan then
    insert into public.attendance_record_history (record_id, status_lama, status_baru, keterangan_lama, keterangan_baru, diubah_oleh)
    values (new.id, case when tg_op = 'UPDATE' then old.status end, new.status,
            case when tg_op = 'UPDATE' then old.keterangan end, new.keterangan, auth.uid());
  end if;
  return new;
end $$;
create trigger attendance_records_history after insert or update on public.attendance_records
  for each row execute function public.log_attendance_change();

-- ---------- 11. attendance_attachments -------------------------------
create table public.attendance_attachments (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.attendance_records (id) on delete cascade,
  storage_path text not null unique,
  nama_file text not null,
  mime_type text,
  ukuran_byte bigint,
  created_at timestamptz not null default now()
);
create index on public.attendance_attachments (record_id);

-- ---------- 12. learning_journals ------------------------------------
create table public.learning_journals (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters (id) on delete restrict,
  class_group_id uuid not null references public.class_groups (id) on delete restrict,
  attendance_session_id uuid references public.attendance_sessions (id) on delete set null,
  tanggal date not null,
  pertemuan_ke smallint not null check (pertemuan_ke > 0),
  materi_pokok text not null,
  tujuan_pembelajaran text,
  model_pembelajaran text,
  metode_pembelajaran text,
  alokasi_waktu text,
  aktivitas_pembelajaran text,
  sumber_belajar text,
  catatan_refleksi text, -- hanya untuk guru
  tindak_lanjut text,     -- hanya untuk guru
  dipublikasikan boolean not null default false,
  dipublikasikan_pada timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (class_group_id, tanggal, pertemuan_ke)
);
create index on public.learning_journals (semester_id, class_group_id);

-- ---------- 13. journal_attachments ----------------------------------
create table public.journal_attachments (
  id uuid primary key default gen_random_uuid(),
  journal_id uuid not null references public.learning_journals (id) on delete cascade,
  storage_path text not null unique,
  nama_file text not null,
  mime_type text,
  ukuran_byte bigint,
  keterangan text,
  urutan smallint not null default 0,
  created_at timestamptz not null default now()
);
create index on public.journal_attachments (journal_id);

-- ---------- 14. assessment_components --------------------------------
create table public.assessment_components (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique, -- contoh: TUGAS, UH, SAS, HADIR
  nama text not null,
  sumber text not null default 'manual' check (sumber in ('manual', 'presensi')),
  urutan smallint not null default 0,
  aktif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.assessment_components (kode, nama, sumber, urutan) values
  ('TUGAS', 'Tugas', 'manual', 1),
  ('UH', 'Ulangan Harian', 'manual', 2),
  ('SAS', 'SAS', 'manual', 3),
  ('HADIR', 'Kehadiran', 'presensi', 4);

-- ---------- 15. assessment_weights -----------------------------------
-- Bobot per semester; boleh khusus satu rombel (class_group_id terisi)
-- atau berlaku untuk semua rombel (class_group_id kosong).
create table public.assessment_weights (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters (id) on delete cascade,
  class_group_id uuid references public.class_groups (id) on delete cascade,
  component_id uuid not null references public.assessment_components (id) on delete restrict,
  bobot numeric(5, 2) not null check (bobot >= 0 and bobot <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index assessment_weights_unik on public.assessment_weights
  (semester_id, coalesce(class_group_id, '00000000-0000-0000-0000-000000000000'::uuid), component_id);

create table public.assessment_weight_history (
  id bigint generated always as identity primary key,
  weight_id uuid,
  semester_id uuid,
  class_group_id uuid,
  component_id uuid,
  bobot_lama numeric(5, 2),
  bobot_baru numeric(5, 2),
  diubah_oleh uuid,
  diubah_pada timestamptz not null default now()
);
create or replace function public.log_weight_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    insert into public.assessment_weight_history (weight_id, semester_id, class_group_id, component_id, bobot_lama, bobot_baru, diubah_oleh)
    values (old.id, old.semester_id, old.class_group_id, old.component_id, old.bobot, null, auth.uid());
    return old;
  end if;
  if tg_op = 'INSERT' or new.bobot is distinct from old.bobot then
    insert into public.assessment_weight_history (weight_id, semester_id, class_group_id, component_id, bobot_lama, bobot_baru, diubah_oleh)
    values (new.id, new.semester_id, new.class_group_id, new.component_id, case when tg_op = 'UPDATE' then old.bobot end, new.bobot, auth.uid());
  end if;
  return new;
end $$;
create trigger assessment_weights_history after insert or update or delete on public.assessment_weights
  for each row execute function public.log_weight_change();

-- ---------- 16. assessments (contoh: "UH 1 Sel") ---------------------
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters (id) on delete restrict,
  class_group_id uuid not null references public.class_groups (id) on delete restrict,
  component_id uuid not null references public.assessment_components (id) on delete restrict,
  judul text not null,
  tanggal date,
  keterangan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (class_group_id, semester_id, component_id, judul)
);

-- ---------- 17. assessment_scores ------------------------------------
create table public.assessment_scores (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete restrict,
  nilai numeric(5, 2) check (nilai between 0 and 100),
  catatan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (assessment_id, student_id)
);
create index on public.assessment_scores (student_id);

create table public.assessment_score_history (
  id bigint generated always as identity primary key,
  score_id uuid not null references public.assessment_scores (id) on delete cascade,
  nilai_lama numeric(5, 2),
  nilai_baru numeric(5, 2),
  diubah_oleh uuid,
  diubah_pada timestamptz not null default now()
);
create or replace function public.log_score_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.nilai is distinct from old.nilai then
    insert into public.assessment_score_history (score_id, nilai_lama, nilai_baru, diubah_oleh)
    values (new.id, case when tg_op = 'UPDATE' then old.nilai end, new.nilai, auth.uid());
  end if;
  return new;
end $$;
create trigger assessment_scores_history after insert or update on public.assessment_scores
  for each row execute function public.log_score_change();

-- ---------- 18. grade_publications -----------------------------------
-- Saat guru mempublikasikan nilai, bobot & hasil dibekukan (snapshot),
-- sehingga perubahan bobot berikutnya tidak diam-diam mengubah nilai siswa.
create table public.grade_publications (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters (id) on delete restrict,
  class_group_id uuid not null references public.class_groups (id) on delete restrict,
  bobot_snapshot jsonb not null,
  kkm numeric(5, 2) not null,
  aktif boolean not null default true,
  dipublikasikan_oleh uuid,
  dipublikasikan_pada timestamptz not null default now(),
  ditarik_pada timestamptz
);
create unique index grade_publications_satu_aktif on public.grade_publications (semester_id, class_group_id) where aktif;

-- ---------- 19. grade_snapshots --------------------------------------
create table public.grade_snapshots (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.grade_publications (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete restrict,
  nilai_komponen jsonb not null, -- {"TUGAS":85,"UH":80,...}
  nilai_akhir numeric(5, 2) not null,
  predikat text not null,
  tuntas boolean not null,
  catatan_guru text,
  unique (publication_id, student_id)
);
create index on public.grade_snapshots (student_id);

-- ---------- 20. student_access_tokens --------------------------------
-- Kode akses siswa TIDAK disimpan dalam bentuk asli, hanya hash-nya.
create table public.student_access_tokens (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  token_hash text not null unique,
  petunjuk text, -- 4 karakter terakhir, untuk dikenali guru
  kedaluwarsa_pada timestamptz,
  dicabut_pada timestamptz,
  terakhir_dipakai timestamptz,
  created_at timestamptz not null default now()
);
create index on public.student_access_tokens (student_id);

-- ---------- 21. activity_logs ----------------------------------------
create table public.activity_logs (
  id bigint generated always as identity primary key,
  user_id uuid default auth.uid(),
  jenis text not null, -- presensi | jurnal | nilai | siswa | pengaturan | tahun | backup
  aksi text not null,  -- tambah | ubah | hapus | publikasi | ...
  judul text not null,
  entitas text,
  entitas_id text,
  detail jsonb,
  created_at timestamptz not null default now()
);
create index on public.activity_logs (created_at desc);

-- ---------- 22. backup_logs ------------------------------------------
create table public.backup_logs (
  id uuid primary key default gen_random_uuid(),
  jenis text not null check (jenis in ('backup', 'restore')),
  nama_file text,
  ukuran_byte bigint,
  jumlah_baris jsonb,
  checksum text,
  status text not null default 'berhasil' check (status in ('berhasil', 'gagal')),
  pesan text,
  dibuat_oleh uuid default auth.uid(),
  created_at timestamptz not null default now()
);

-- ---------- Trigger updated_at ---------------------------------------
do $$
declare t text;
begin
  foreach t in array array['profiles','school_settings','academic_years','semesters','class_groups','students',
    'student_enrollments','attendance_sessions','attendance_records','learning_journals','assessment_components',
    'assessment_weights','assessments','assessment_scores']
  loop
    execute format('create trigger %I_updated before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- =====================================================================
-- KEAMANAN (Row Level Security)
-- Semua tabel terkunci. Hanya guru yang login boleh membaca/mengubah.
-- Siswa TIDAK punya akses tabel sama sekali; portal siswa hanya lewat
-- fungsi khusus di bawah yang memeriksa kode akses.
-- =====================================================================
do $$
declare t text;
begin
  foreach t in array array['profiles','school_settings','academic_years','semesters','classes','class_groups','students',
    'student_enrollments','attendance_sessions','attendance_records','attendance_record_history','attendance_attachments',
    'learning_journals','journal_attachments','assessment_components','assessment_weights','assessment_weight_history',
    'assessments','assessment_scores','assessment_score_history','grade_publications','grade_snapshots',
    'student_access_tokens','activity_logs','backup_logs']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    if t <> 'profiles' then
      execute format('create policy guru_kelola on public.%I for all to authenticated using (public.is_guru()) with check (public.is_guru())', t);
    end if;
  end loop;
end $$;

-- Riwayat tidak boleh diubah/dihapus oleh siapa pun lewat aplikasi
revoke update, delete on public.attendance_record_history, public.assessment_weight_history,
  public.assessment_score_history, public.activity_logs from authenticated;

-- profiles: setiap akun boleh melihat profilnya sendiri; guru melihat semua.
create policy profil_lihat on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_guru());
create policy profil_ubah_sendiri on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy profil_guru_ubah on public.profiles for update to authenticated
  using (public.is_guru()) with check (public.is_guru());

-- Peran hanya boleh diubah oleh guru (mencegah akun "menunggu" menaikkan dirinya)
create or replace function public.lindungi_peran() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.peran is distinct from old.peran and not public.is_guru() then
    raise exception 'Tidak diizinkan mengubah peran akun';
  end if;
  return new;
end $$;
create trigger profiles_lindungi_peran before update on public.profiles
  for each row execute function public.lindungi_peran();

-- Helper hash kode akses
create or replace function public.hash_kode(kode text) returns text
language sql immutable set search_path = public, extensions as $$
  select encode(extensions.digest(upper(btrim(kode)), 'sha256'), 'hex')
$$;
revoke execute on function public.hash_kode(text) from public, anon;

-- Guru membuat kode akses baru untuk seorang siswa. Kode asli hanya
-- ditampilkan SEKALI kepada guru; database hanya menyimpan hash.
create or replace function public.buat_kode_akses(p_student_id uuid, p_berlaku_hari int default null)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  kode text;
  abjad constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
begin
  if not public.is_guru() then raise exception 'Hanya guru'; end if;
  kode := '';
  for i in 1..10 loop
    kode := kode || substr(abjad, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % length(abjad)), 1);
  end loop;
  kode := substr(kode, 1, 5) || '-' || substr(kode, 6, 5);
  -- cabut kode lama siswa ini
  update public.student_access_tokens set dicabut_pada = now() where student_id = p_student_id and dicabut_pada is null;
  insert into public.student_access_tokens (student_id, token_hash, petunjuk, kedaluwarsa_pada)
  values (p_student_id, public.hash_kode(kode), right(kode, 4),
          case when p_berlaku_hari is null then null else now() + make_interval(days => p_berlaku_hari) end);
  return kode;
end $$;
revoke execute on function public.buat_kode_akses(uuid, int) from public, anon;
grant execute on function public.buat_kode_akses(uuid, int) to authenticated;

-- Mencari siswa dari kode (internal)
create or replace function public._siswa_dari_kode(kode text) returns uuid
language plpgsql security definer set search_path = public as $$
declare sid uuid;
begin
  select student_id into sid from public.student_access_tokens
   where token_hash = public.hash_kode(kode)
     and dicabut_pada is null
     and (kedaluwarsa_pada is null or kedaluwarsa_pada > now());
  if sid is null then
    perform pg_sleep(0.4); -- memperlambat tebak-tebakan kode
    raise exception 'Kode akses tidak valid' using errcode = '28000';
  end if;
  update public.student_access_tokens set terakhir_dipakai = now() where token_hash = public.hash_kode(kode);
  return sid;
end $$;
revoke execute on function public._siswa_dari_kode(text) from public, anon, authenticated;

-- PORTAL SISWA: satu-satunya pintu yang dapat dipanggil tanpa login.
-- Mengembalikan HANYA data milik siswa pemegang kode:
-- identitas singkat, jurnal kelasnya yang sudah dipublikasikan,
-- rekap kehadiran pribadinya, dan nilai pribadinya yang sudah dipublikasikan.
create or replace function public.portal_siswa(kode text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  sid uuid;
  hasil jsonb;
begin
  sid := public._siswa_dari_kode(kode);
  select jsonb_build_object(
    'sekolah', (select jsonb_build_object('nama', nama_sekolah, 'kabupaten', kabupaten, 'provinsi', provinsi, 'logo_path', logo_path) from public.school_settings where id = 1),
    'siswa', (select jsonb_build_object('nama', s.nama_lengkap, 'nis', s.nis) from public.students s where s.id = sid),
    'kelas', coalesce((
      select jsonb_agg(jsonb_build_object(
        'tahun_ajaran', ay.nama, 'rombel', cg.nama, 'class_group_id', cg.id
      ) order by ay.nama desc)
      from public.student_enrollments e
      join public.class_groups cg on cg.id = e.class_group_id
      join public.academic_years ay on ay.id = e.academic_year_id
      where e.student_id = sid), '[]'::jsonb),
    'jurnal', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', j.id, 'tanggal', j.tanggal, 'pertemuan_ke', j.pertemuan_ke, 'semester', sm.nama, 'tahun_ajaran', ay.nama,
        'rombel', cg.nama, 'materi_pokok', j.materi_pokok, 'tujuan_pembelajaran', j.tujuan_pembelajaran,
        'model_pembelajaran', j.model_pembelajaran, 'metode_pembelajaran', j.metode_pembelajaran,
        'alokasi_waktu', j.alokasi_waktu, 'aktivitas_pembelajaran', j.aktivitas_pembelajaran, 'sumber_belajar', j.sumber_belajar,
        'foto', coalesce((select jsonb_agg(ja.storage_path order by ja.urutan) from public.journal_attachments ja where ja.journal_id = j.id), '[]'::jsonb)
      ) order by j.tanggal desc, j.pertemuan_ke desc)
      from public.learning_journals j
      join public.semesters sm on sm.id = j.semester_id
      join public.academic_years ay on ay.id = sm.academic_year_id
      join public.class_groups cg on cg.id = j.class_group_id
      where j.dipublikasikan
        and exists (select 1 from public.student_enrollments e where e.student_id = sid and e.class_group_id = j.class_group_id)
    ), '[]'::jsonb),
    'presensi', coalesce((
      select jsonb_agg(x order by x->>'tanggal') from (
        select jsonb_build_object('tanggal', ss.tanggal, 'pertemuan_ke', ss.pertemuan_ke, 'semester', sm.nama,
               'tahun_ajaran', ay.nama, 'status', r.status) as x
        from public.attendance_records r
        join public.attendance_sessions ss on ss.id = r.session_id
        join public.semesters sm on sm.id = ss.semester_id
        join public.academic_years ay on ay.id = sm.academic_year_id
        where r.student_id = sid) q
    ), '[]'::jsonb),
    'nilai', coalesce((
      select jsonb_agg(jsonb_build_object(
        'tahun_ajaran', ay.nama, 'semester', sm.nama, 'rombel', cg.nama, 'bobot', gp.bobot_snapshot, 'kkm', gp.kkm,
        'nilai_komponen', g.nilai_komponen, 'nilai_akhir', g.nilai_akhir, 'predikat', g.predikat,
        'tuntas', g.tuntas, 'catatan_guru', g.catatan_guru, 'dipublikasikan_pada', gp.dipublikasikan_pada
      ) order by gp.dipublikasikan_pada)
      from public.grade_snapshots g
      join public.grade_publications gp on gp.id = g.publication_id and gp.aktif
      join public.semesters sm on sm.id = gp.semester_id
      join public.academic_years ay on ay.id = sm.academic_year_id
      join public.class_groups cg on cg.id = gp.class_group_id
      where g.student_id = sid
    ), '[]'::jsonb)
  ) into hasil;
  return hasil;
end $$;
revoke execute on function public.portal_siswa(text) from public;
grant execute on function public.portal_siswa(text) to anon, authenticated;

-- Fungsi internal lain tidak boleh dipanggil dari luar
revoke execute on function public.handle_new_user(), public.log_attendance_change(), public.log_weight_change(),
  public.log_score_change(), public.lindungi_peran(), public.set_updated_at() from public, anon, authenticated;
grant execute on function public.is_guru() to authenticated;
revoke execute on function public.is_guru() from anon;

-- =====================================================================
-- PENYIMPANAN FILE (Supabase Storage)
-- lampiran : surat izin/dokter, dokumentasi IKS (privat, hanya guru)
-- jurnal   : foto dokumentasi jurnal (privat; portal memakai tautan
--            sementara yang dibuat aplikasi)
-- profil   : logo sekolah & foto guru (privat, hanya guru)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('lampiran', 'lampiran', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf']),
  ('jurnal', 'jurnal', false, 5242880, array['image/jpeg','image/png','image/webp']),
  ('profil', 'profil', false, 2097152, array['image/jpeg','image/png','image/webp','image/svg+xml'])
on conflict (id) do nothing;

create policy guru_kelola_berkas on storage.objects for all to authenticated
  using (bucket_id in ('lampiran', 'jurnal', 'profil') and public.is_guru())
  with check (bucket_id in ('lampiran', 'jurnal', 'profil') and public.is_guru());

-- =====================================================================
-- DATA AWAL (dapat diubah guru di aplikasi)
-- =====================================================================
with ta as (
  insert into public.academic_years (nama, tanggal_mulai, tanggal_selesai, status)
  values ('2026/2027', '2026-07-13', '2027-06-30', 'aktif') returning id
), sm as (
  insert into public.semesters (academic_year_id, nama, tanggal_mulai, tanggal_selesai, aktif)
  select id, 'Ganjil', '2026-07-13'::date, '2026-12-19'::date, true from ta
  union all
  select id, 'Genap', '2027-01-04'::date, '2027-06-30'::date, false from ta
  returning id
)
insert into public.assessment_weights (semester_id, component_id, bobot)
select sm.id, c.id, case c.kode when 'TUGAS' then 20 when 'UH' then 30 when 'SAS' then 30 else 20 end
from sm cross join public.assessment_components c;
