-- Uji keamanan RLS & portal siswa (dijalankan lokal setelah stub + migrasi)
\set ON_ERROR_STOP 1
insert into auth.users (id, email) values ('11111111-1111-1111-1111-111111111111', 'guru@contoh.id');
insert into auth.users (id, email) values ('22222222-2222-2222-2222-222222222222', 'orang.lain@contoh.id');
select email, p.peran from auth.users u join public.profiles p on p.id = u.id order by email;

-- Siapkan data sebagai guru
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
insert into class_groups (academic_year_id, class_id, nama)
  select ay.id, c.id, 'XI IPA 1' from academic_years ay, classes c where c.tingkat='XI';
insert into class_groups (academic_year_id, class_id, nama)
  select ay.id, c.id, 'XI IPA 2' from academic_years ay, classes c where c.tingkat='XI';
insert into students (nis, nisn, nama_lengkap, jenis_kelamin) values ('1001','0012345678','Siswa Satu','L'),('1002','0012345679','Siswa Dua','P');
insert into student_enrollments (student_id, academic_year_id, class_group_id)
  select s.id, cg.academic_year_id, cg.id from students s, class_groups cg
  where (s.nis='1001' and cg.nama='XI IPA 1') or (s.nis='1002' and cg.nama='XI IPA 2');
insert into attendance_sessions (semester_id, class_group_id, tanggal, pertemuan_ke)
  select sm.id, cg.id, '2026-12-15', 1 from semesters sm, class_groups cg where sm.nama='Ganjil';
insert into attendance_records (session_id, student_id, status)
  select ss.id, e.student_id, 'H' from attendance_sessions ss join student_enrollments e on e.class_group_id = ss.class_group_id;
update attendance_records set status='IKS', keterangan='Olimpiade Biologi' where student_id=(select id from students where nis='1001');
select count(*) as riwayat_presensi from attendance_record_history;
insert into learning_journals (semester_id, class_group_id, tanggal, pertemuan_ke, materi_pokok, dipublikasikan, catatan_refleksi)
  select sm.id, cg.id, '2026-12-15', 1, 'Materi '||cg.nama, cg.nama='XI IPA 1', 'RAHASIA GURU' from semesters sm, class_groups cg where sm.nama='Ganjil';
select public.buat_kode_akses((select id from students where nis='1001')) as kode \gset
\echo kode siswa satu: :kode

-- UJI 1: keterangan wajib untuk Sakit
do $$ begin
  update attendance_records set status='S', keterangan=null where student_id=(select id from students where nis='1002');
  raise exception 'GAGAL: sakit tanpa keterangan lolos';
exception when check_violation then raise notice 'LULUS: sakit tanpa keterangan ditolak';
end $$;

-- UJI 2: presensi ganda ditolak
do $$ begin
  insert into attendance_records (session_id, student_id, status) select session_id, student_id, 'H' from attendance_records limit 1;
  raise exception 'GAGAL: presensi ganda lolos';
exception when unique_violation then raise notice 'LULUS: presensi ganda ditolak';
end $$;

-- UJI 3: akun kedua (bukan guru) tidak melihat apa pun
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
select (select count(*) from students) as siswa_terlihat_akun_lain, (select count(*) from attendance_records) as presensi_terlihat;
do $$ begin
  update profiles set peran='guru' where id = auth.uid();
  raise exception 'GAGAL: akun menaikkan perannya sendiri';
exception when raise_exception then
  if sqlerrm like 'GAGAL%' then raise; end if;
  raise notice 'LULUS: akun lain tidak bisa menjadi guru sendiri (%)', sqlerrm;
end $$;

-- UJI 4: pengunjung tanpa login (anon)
reset request.jwt.claim.sub;
set role anon;
do $$ begin
  perform count(*) from students;
  raise exception 'GAGAL: anon bisa membaca tabel siswa';
exception when insufficient_privilege then raise notice 'LULUS: anon tidak bisa membaca tabel siswa';
end $$;
do $$ begin
  perform public.portal_siswa('SALAH-KODE1');
  raise exception 'GAGAL: kode salah diterima';
exception when invalid_authorization_specification then raise notice 'LULUS: kode salah ditolak';
end $$;
select jsonb_pretty(public.portal_siswa(:'kode')) as portal;
select case when public.portal_siswa(:'kode')::text like '%RAHASIA%' then 'GAGAL: refleksi guru bocor'
            when public.portal_siswa(:'kode')::text like '%Siswa Dua%' then 'GAGAL: data siswa lain bocor'
            when public.portal_siswa(:'kode')::text like '%XI IPA 2%' then 'GAGAL: jurnal kelas lain bocor'
            else 'LULUS: portal hanya berisi data siswa sendiri' end as hasil;
