import clsx from 'clsx'
import {
  BarChart3, Building2, Camera, CheckCircle2, ChevronDown, ChevronUp, ClipboardList, Database, DatabaseBackup, Download, FlaskConical, History,
  ImageUp, Info, KeyRound, Loader2, Lock, LogOut, Pencil, RotateCcw, Save, Settings, ShieldCheck, SlidersHorizontal, Target,
  UserCheck, UserRound, Users, X,
} from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Card, Kosong } from '../components/ui/Card'
import { Field, Input } from '../components/ui/Field'
import { PageHeader } from '../components/ui/PageHeader'
import { useToast } from '../components/ui/Toast'
import { useApp, type SekolahDb } from '../lib/app-context'
import { useAuth, type Profil } from '../lib/auth'
import { unggahBerkas, useBerkasUrl } from '../lib/berkas'
import { catatAktivitas, pesanError, supabase, supabaseSiap } from '../lib/supabase'

const TAB = [
  { id: 'umum', label: 'Profil & Umum', icon: Building2 },
  { id: 'akun', label: 'Pengguna', icon: Users },
  { id: 'penilaian', label: 'Penilaian & KKM', icon: BarChart3 },
  { id: 'backup', label: 'Backup & Data', icon: Database },
  { id: 'keamanan', label: 'Keamanan', icon: ShieldCheck },
  { id: 'aktivitas', label: 'Riwayat', icon: History },
  { id: 'demo', label: 'Data Demo', icon: FlaskConical },
] as const
type TabId = (typeof TAB)[number]['id']

function BelumTersambung() {
  return <Kosong teks="Database belum tersambung. Pengaturan ini bisa disimpan setelah aplikasi terhubung ke Supabase." />
}

function Tombol({ proses, children }: { proses: boolean; children: ReactNode }) {
  return <button className="btn-primary" disabled={proses}>{proses ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}{children}</button>
}

function ProfilSekolah() {
  const { sekolahDb, muatUlang } = useApp()
  const toast = useToast()
  const [f, setF] = useState<SekolahDb | null>(sekolahDb)
  const [proses, setProses] = useState(false)
  const logoUrl = useBerkasUrl('profil', f?.logo_path)
  useEffect(() => setF(sekolahDb), [sekolahDb])
  if (!supabaseSiap) return <BelumTersambung />
  if (!f) return <Loader2 className="animate-spin" />
  const set = (k: keyof SekolahDb) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  async function simpan(e: FormEvent) {
    e.preventDefault()
    if (!f || !supabase) return
    if (!f.nama_sekolah.trim()) return toast('Nama sekolah wajib diisi.', 'gagal')
    if (f.npsn && !/^\d{8}$/.test(f.npsn)) return toast('NPSN harus 8 digit angka.', 'gagal')
    setProses(true)
    const { error } = await supabase.from('school_settings').update({
      nama_sekolah: f.nama_sekolah.trim(), npsn: f.npsn || null, alamat: f.alamat || null, kabupaten: f.kabupaten,
      provinsi: f.provinsi, kepala_sekolah: f.kepala_sekolah || null, nip_kepala_sekolah: f.nip_kepala_sekolah || null,
      mata_pelajaran: f.mata_pelajaran, logo_path: f.logo_path,
    }).eq('id', 1)
    setProses(false)
    if (error) return toast(pesanError(error), 'gagal')
    await catatAktivitas('pengaturan', 'ubah', 'Profil sekolah diperbarui')
    await muatUlang()
    toast('Profil sekolah berhasil disimpan.')
  }

  async function gantiLogo(file: File | undefined) {
    if (!file || !f) return
    try {
      const path = await unggahBerkas('profil', 'logo', file)
      setF({ ...f, logo_path: path })
      toast('Logo terunggah. Klik Simpan untuk menerapkan.')
    } catch (err) { toast(pesanError(err), 'gagal') }
  }

  return (
    <form onSubmit={simpan} className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-2xl border border-cream bg-ivory">
          {logoUrl ? <img src={logoUrl} alt="Logo sekolah" className="h-full w-full object-contain" /> : <Building2 className="text-forest/40" size={36} />}
        </div>
        <label className="btn-ghost cursor-pointer">
          <ImageUp size={18} /> Unggah logo
          <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" onChange={(e) => gantiLogo(e.target.files?.[0])} />
        </label>
        <span className="text-xs text-forest/60">PNG/JPG/WEBP/SVG, maks 2 MB</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama sekolah"><Input value={f.nama_sekolah} onChange={set('nama_sekolah')} required /></Field>
        <Field label="NPSN" hint="8 digit, boleh dikosongkan"><Input value={f.npsn ?? ''} onChange={set('npsn')} inputMode="numeric" /></Field>
        <Field label="Alamat"><Input value={f.alamat ?? ''} onChange={set('alamat')} /></Field>
        <Field label="Kabupaten/Kota"><Input value={f.kabupaten} onChange={set('kabupaten')} /></Field>
        <Field label="Provinsi"><Input value={f.provinsi} onChange={set('provinsi')} /></Field>
        <Field label="Mata pelajaran"><Input value={f.mata_pelajaran} onChange={set('mata_pelajaran')} /></Field>
        <Field label="Kepala sekolah" hint="Dipakai pada tanda tangan laporan"><Input value={f.kepala_sekolah ?? ''} onChange={set('kepala_sekolah')} /></Field>
        <Field label="NIP kepala sekolah"><Input value={f.nip_kepala_sekolah ?? ''} onChange={set('nip_kepala_sekolah')} /></Field>
      </div>
      <Tombol proses={proses}>Simpan profil sekolah</Tombol>
    </form>
  )
}

function ProfilGuru() {
  const { profil, muatUlangProfil } = useAuth()
  const toast = useToast()
  const [f, setF] = useState<Profil | null>(profil)
  const [proses, setProses] = useState(false)
  const fotoUrl = useBerkasUrl('profil', f?.foto_path)
  useEffect(() => setF(profil), [profil])
  if (!supabaseSiap) return <BelumTersambung />
  if (!f) return <Loader2 className="animate-spin" />
  const set = (k: keyof Profil) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  async function simpan(e: FormEvent) {
    e.preventDefault()
    if (!f || !supabase) return
    if (f.nama_lengkap.trim().length < 3) return toast('Nama lengkap wajib diisi.', 'gagal')
    if (f.nip && !/^\d{18}$/.test(f.nip.replace(/\s/g, ''))) return toast('NIP harus 18 digit angka (atau kosongkan).', 'gagal')
    setProses(true)
    const { error } = await supabase.from('profiles').update({
      nama_lengkap: f.nama_lengkap.trim(), gelar: f.gelar || null, nip: f.nip ? f.nip.replace(/\s/g, '') : null,
      sapaan: f.sapaan, jabatan: f.jabatan, foto_path: f.foto_path,
    }).eq('id', f.id)
    setProses(false)
    if (error) return toast(pesanError(error), 'gagal')
    await catatAktivitas('pengaturan', 'ubah', 'Profil guru diperbarui')
    await muatUlangProfil()
    toast('Profil guru berhasil disimpan.')
  }

  async function gantiFoto(file: File | undefined) {
    if (!file || !f) return
    try {
      const path = await unggahBerkas('profil', 'guru', file)
      setF({ ...f, foto_path: path })
      toast('Foto terunggah. Klik Simpan untuk menerapkan.')
    } catch (err) { toast(pesanError(err), 'gagal') }
  }

  return (
    <form onSubmit={simpan} className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-full border border-cream bg-ivory">
          {fotoUrl ? <img src={fotoUrl} alt="Foto profil" className="h-full w-full object-cover" /> : <UserRound className="text-forest/40" size={40} />}
        </div>
        <label className="btn-ghost cursor-pointer">
          <ImageUp size={18} /> Unggah foto
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => gantiFoto(e.target.files?.[0])} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama lengkap (tanpa gelar)"><Input value={f.nama_lengkap} onChange={set('nama_lengkap')} /></Field>
        <Field label="Gelar" hint="Contoh: S.Pd."><Input value={f.gelar ?? ''} onChange={set('gelar')} /></Field>
        <Field label="NIP" hint="18 digit, boleh dikosongkan"><Input value={f.nip ?? ''} onChange={set('nip')} inputMode="numeric" /></Field>
        <Field label="Sapaan di dasbor">
          <select className="field w-full" value={f.sapaan} onChange={set('sapaan')}>
            <option>Bapak</option><option>Ibu</option><option>Bapak/Ibu</option>
          </select>
        </Field>
        <Field label="Jabatan"><Input value={f.jabatan} onChange={set('jabatan')} /></Field>
      </div>
      <Tombol proses={proses}>Simpan profil guru</Tombol>
    </form>
  )
}

function ManajemenAkun() {
  const { profil } = useAuth()
  const toast = useToast()
  const [daftar, setDaftar] = useState<Profil[] | null>(null)
  const muat = async () => {
    if (!supabase) return
    const { data } = await supabase.from('profiles').select('*').order('created_at')
    setDaftar((data as Profil[]) ?? [])
  }
  useEffect(() => { muat() }, [])
  if (!supabaseSiap) return <BelumTersambung />
  async function ubahPeran(p: Profil, peran: Profil['peran']) {
    if (!supabase) return
    const { error } = await supabase.from('profiles').update({ peran }).eq('id', p.id)
    if (error) return toast(pesanError(error), 'gagal')
    await catatAktivitas('pengaturan', 'ubah', `Akses akun ${p.nama_lengkap || p.id.slice(0, 8)} diubah menjadi ${peran}`)
    toast('Akses akun diperbarui.')
    muat()
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-forest/70">Akun pertama otomatis menjadi guru (admin utama). Akun lain yang mendaftar harus disetujui di sini sebelum bisa membuka data.</p>
      {!daftar ? <Loader2 className="animate-spin" /> : (
        <div className="overflow-x-auto rounded-xl border border-cream">
          <table className="w-full text-sm">
            <thead className="bg-ivory text-left"><tr><th className="p-3">Nama</th><th className="p-3">Status</th><th className="p-3 text-right">Aksi</th></tr></thead>
            <tbody>
              {daftar.map((p) => (
                <tr key={p.id} className="border-t border-cream">
                  <td className="p-3">{p.nama_lengkap || '(tanpa nama)'} {p.id === profil?.id && <span className="text-xs text-forest/60">(Anda)</span>}</td>
                  <td className="p-3"><span className={clsx('rounded-full px-2 py-0.5 text-xs font-semibold', p.peran === 'guru' ? 'bg-[#E4F2E1]' : 'bg-gold/20')}>{p.peran === 'guru' ? 'Guru' : 'Menunggu'}</span></td>
                  <td className="p-3 text-right">
                    {p.id !== profil?.id && (p.peran === 'guru'
                      ? <button className="btn-ghost" onClick={() => ubahPeran(p, 'menunggu')}>Cabut akses</button>
                      : <button className="btn-primary" onClick={() => ubahPeran(p, 'guru')}><UserCheck size={16} /> Setujui</button>)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function Keamanan() {
  const { keluar, session } = useAuth()
  const toast = useToast()
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [proses, setProses] = useState(false)
  if (!supabaseSiap) return <BelumTersambung />
  async function simpan(e: FormEvent) {
    e.preventDefault()
    if (pw.length < 8) return toast('Password baru minimal 8 karakter.', 'gagal')
    if (pw !== pw2) return toast('Ulangi password belum sama.', 'gagal')
    setProses(true)
    const { error } = await supabase!.auth.updateUser({ password: pw })
    setProses(false)
    if (error) return toast(pesanError(error), 'gagal')
    setPw(''); setPw2('')
    await catatAktivitas('pengaturan', 'ubah', 'Password akun diganti')
    toast('Password berhasil diganti.')
  }
  return (
    <div className="space-y-6">
      <p className="text-sm">Masuk sebagai <b>{session?.user.email}</b></p>
      <form onSubmit={simpan} className="grid max-w-md gap-4">
        <Field label="Password baru"><Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></Field>
        <Field label="Ulangi password baru"><Input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" /></Field>
        <div><Tombol proses={proses}>Ganti password</Tombol></div>
      </form>
      <button className="btn-ghost" onClick={keluar}><LogOut size={18} /> Keluar dari aplikasi</button>
    </div>
  )
}

interface Log { id: number; created_at: string; jenis: string; judul: string }
function RiwayatAktivitas() {
  const [log, setLog] = useState<Log[] | null>(null)
  const [hal, setHal] = useState(0)
  useEffect(() => {
    if (!supabase) return
    supabase.from('activity_logs').select('id, created_at, jenis, judul').order('created_at', { ascending: false }).range(hal * 20, hal * 20 + 19)
      .then(({ data }) => setLog((data as Log[]) ?? []))
  }, [hal])
  if (!supabaseSiap) return <BelumTersambung />
  if (!log) return <Loader2 className="animate-spin" />
  return (
    <div className="space-y-3">
      {!log.length ? <Kosong teks="Belum ada aktivitas." /> : (
        <ul className="divide-y divide-cream rounded-xl border border-cream">
          {log.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-2 p-3 text-sm">
              <span className="rounded-full bg-ivory px-2 py-0.5 text-xs font-semibold capitalize">{l.jenis}</span>
              <span className="flex-1">{l.judul}</span>
              <span className="text-xs text-forest/60">{new Date(l.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <button className="btn-ghost" disabled={hal === 0} onClick={() => setHal(hal - 1)}>Sebelumnya</button>
        <button className="btn-ghost" disabled={log.length < 20} onClick={() => setHal(hal + 1)}>Berikutnya</button>
      </div>
    </div>
  )
}

function DataDemo() {
  const { mode, setMode } = useApp()
  return (
    <div className="space-y-3 text-sm">
      <p>Data demo dipakai untuk mencoba aplikasi. Data demo <b>tidak pernah</b> disimpan ke database dan tidak tercampur dengan data asli.</p>
      <p>Mode saat ini: <b>{mode === 'demo' ? 'DEMO' : 'Data asli'}</b></p>
      <button className="btn-primary" onClick={() => setMode(mode === 'demo' ? 'asli' : 'demo')}>
        {mode === 'demo' ? 'Pindah ke data asli' : 'Coba dengan data demo'}
      </button>
    </div>
  )
}

// ---------- Tampilan ringkas (sesuai gambar referensi) ----------

function Baris({ label, nilai }: { label: string; nilai: ReactNode }) {
  return (
    <div className="grid grid-cols-[130px_1fr] items-center gap-3 border-b border-[#F0EADB] py-1.5 last:border-0 sm:grid-cols-[150px_1fr]">
      <span className="text-[15px] font-semibold">{label}</span>
      <span className="min-h-[34px] rounded-lg border border-[#ECE5D3] bg-white px-3 py-1.5 text-[15px]">{nilai || <span className="text-forest/40">–</span>}</span>
    </div>
  )
}

function KartuIdentitas({ onUbah }: { onUbah: () => void }) {
  const { sekolahDb, data } = useApp()
  const logoUrl = useBerkasUrl('profil', sekolahDb?.logo_path)
  return (
    <Card judul="Identitas Sekolah" icon={Building2} aksi={<button onClick={onUbah} className="btn-ghost min-h-[38px] py-1.5"><Pencil size={16} /> Ubah Identitas</button>}>
      <div className="grid gap-5 sm:grid-cols-[170px_1fr]">
        <div className="flex flex-col items-center gap-3">
          <div className="grid h-40 w-36 place-items-center overflow-hidden rounded-2xl border border-dashed border-[#D9CFB5] bg-[#FBF8F0]">
            {logoUrl ? <img src={logoUrl} alt="Logo sekolah" className="h-full w-full object-contain p-2" /> : <span className="px-3 text-center text-xs text-forest/50"><Building2 className="mx-auto mb-1" size={34} />Logo sekolah belum diunggah</span>}
          </div>
          <button onClick={onUbah} className="btn-ghost min-h-[38px] py-1.5"><Camera size={16} /> Ubah Logo</button>
        </div>
        <div>
          <Baris label="Nama Sekolah" nilai={sekolahDb?.nama_sekolah ?? data.sekolah.namaSekolah} />
          <Baris label="NPSN" nilai={sekolahDb?.npsn} />
          <Baris label="Alamat" nilai={sekolahDb ? [sekolahDb.alamat, sekolahDb.kabupaten].filter(Boolean).join(', ') : data.sekolah.wilayah} />
          <Baris label="Kepala Sekolah" nilai={sekolahDb?.kepala_sekolah} />
          <Baris label="Mata Pelajaran" nilai={sekolahDb?.mata_pelajaran ?? 'Biologi'} />
        </div>
      </div>
    </Card>
  )
}

function KartuGuru({ onUbah }: { onUbah: () => void }) {
  const { profil, session } = useAuth()
  const { data } = useApp()
  const foto = useBerkasUrl('profil', profil?.foto_path)
  return (
    <Card judul="Profil Guru (Akun Saya)" icon={UserRound} aksi={<button onClick={onUbah} className="btn-ghost min-h-[38px] py-1.5"><Pencil size={16} /> Ubah Profil</button>}>
      <div className="grid gap-5 sm:grid-cols-[170px_1fr]">
        <div className="relative mx-auto h-40 w-40">
          <div className="grid h-40 w-40 place-items-center overflow-hidden rounded-full border-4 border-white bg-[#EEF3E6] shadow-md">
            {foto ? <img src={foto} alt="Foto profil" className="h-full w-full object-cover" /> : <UserRound size={64} className="text-forest/35" />}
          </div>
          <button onClick={onUbah} className="absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-full bg-[#2E7D32] text-white shadow" aria-label="Ubah foto"><Camera size={18} /></button>
        </div>
        <div>
          <Baris label="Nama" nilai={profil ? [profil.nama_lengkap, profil.gelar].filter(Boolean).join(', ') : data.sekolah.namaGuru} />
          <Baris label="NIP / ID" nilai={profil?.nip} />
          <Baris label="Jabatan" nilai={profil?.jabatan ?? data.sekolah.jabatan} />
          <Baris label="Mata Pelajaran" nilai="Biologi" />
          <Baris label="Email" nilai={session?.user.email} />
        </div>
      </div>
    </Card>
  )
}

interface BobotBaris { nama: string; bobot: number }
const BOBOT_DEFAULT: BobotBaris[] = [{ nama: 'Tugas', bobot: 20 }, { nama: 'Ulangan Harian (UH)', bobot: 30 }, { nama: 'Sumatif Akhir Semester (SAS)', bobot: 30 }, { nama: 'Kehadiran', bobot: 20 }]

function KartuBobot() {
  const [bobot, setBobot] = useState<BobotBaris[]>(BOBOT_DEFAULT)
  useEffect(() => {
    if (!supabase) return
    supabase.from('assessment_weights').select('bobot, class_group_id, assessment_components(nama, urutan), semesters!inner(aktif)')
      .eq('semesters.aktif', true).is('class_group_id', null)
      .then(({ data }) => {
        type R = { bobot: number; assessment_components: { nama: string; urutan: number } | null }
        const rows = ((data ?? []) as unknown as R[]).filter((r) => r.assessment_components)
        if (rows.length) setBobot(rows.sort((a, b) => a.assessment_components!.urutan - b.assessment_components!.urutan).map((r) => ({ nama: r.assessment_components!.nama, bobot: Number(r.bobot) })))
      })
  }, [])
  const total = bobot.reduce((a, b) => a + b.bobot, 0)
  return (
    <Card judul="Pengaturan Penilaian (Default)" icon={ClipboardList}>
      <div className="overflow-hidden rounded-xl border border-[#ECE5D3]">
        <div className="grid grid-cols-[1fr_96px] bg-[#F6F3EA] px-4 py-2 text-sm font-semibold"><span className="pl-8">Komponen Penilaian</span><span className="text-center">Bobot (%)</span></div>
        {bobot.map((b) => (
          <div key={b.nama} className="grid grid-cols-[1fr_96px] items-center border-t border-[#F0EADB] px-4 py-2 text-[15px]">
            <span className="flex items-center gap-3"><CheckCircle2 size={20} className="text-[#2E7D32]" />{b.nama}</span>
            <span className="rounded-lg border border-[#ECE5D3] bg-white py-1 text-center font-semibold">{b.bobot}</span>
          </div>
        ))}
        <div className="grid grid-cols-[1fr_96px] bg-[#EAF2DD] px-4 py-2.5 font-serif text-lg font-bold"><span>Total Bobot</span><span className="text-center">{total} %</span></div>
      </div>
      <p className="mt-3 flex gap-2 rounded-xl bg-[#F6F3EA] p-3 text-sm"><Info size={18} className="shrink-0" />Bobot dapat diubah per kelas, per semester, dan per komponen di menu Penilaian → Komponen &amp; Bobot (Tahap 6).</p>
    </Card>
  )
}

function KartuKkm() {
  const { sekolahDb, muatUlang } = useApp()
  const toast = useToast()
  const [kkm, setKkm] = useState<number>(sekolahDb?.kkm ?? 75)
  const [proses, setProses] = useState(false)
  useEffect(() => { if (sekolahDb) setKkm(Number(sekolahDb.kkm)) }, [sekolahDb])
  async function simpan() {
    if (!supabase) return toast('Database belum tersambung.', 'gagal')
    if (!(kkm >= 0 && kkm <= 100)) return toast('KKM harus antara 0 dan 100.', 'gagal')
    setProses(true)
    const { error } = await supabase.from('school_settings').update({ kkm }).eq('id', 1)
    setProses(false)
    if (error) return toast(pesanError(error), 'gagal')
    await catatAktivitas('pengaturan', 'ubah', `KKM diubah menjadi ${kkm}`)
    await muatUlang()
    toast('KKM berhasil disimpan.')
  }
  return (
    <Card judul="Pengaturan KKM" icon={Target}>
      <p className="mb-2 text-[15px]">KKM Mata Pelajaran Biologi</p>
      <div className="flex flex-wrap items-center gap-3">
        <ClipboardList size={40} strokeWidth={1.5} className="text-[#1B5E20]" />
        <div className="flex items-center rounded-xl border border-[#ECE5D3] bg-[#FFF8DF]">
          <input type="number" min={0} max={100} value={kkm} onChange={(e) => setKkm(Number(e.target.value))} aria-label="KKM"
            className="w-20 bg-transparent py-2 text-center font-serif text-3xl font-bold focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
          <div className="flex flex-col pr-1">
            <button onClick={() => setKkm(Math.min(100, kkm + 1))} aria-label="Naikkan KKM" className="px-1"><ChevronUp size={18} /></button>
            <button onClick={() => setKkm(Math.max(0, kkm - 1))} aria-label="Turunkan KKM" className="px-1"><ChevronDown size={18} /></button>
          </div>
        </div>
        <button className="btn-primary ml-auto" onClick={simpan} disabled={proses}>{proses ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}Simpan</button>
      </div>
    </Card>
  )
}

function KartuPengguna({ keTab }: { keTab: (t: TabId) => void }) {
  const [jml, setJml] = useState({ guru: 0, menunggu: 0, siswa: 0 })
  useEffect(() => {
    if (!supabase) return
    Promise.all([
      supabase.from('profiles').select('peran'),
      supabase.from('student_access_tokens').select('id', { count: 'exact', head: true }).is('dicabut_pada', null),
    ]).then(([p, t]) => {
      const r = (p.data ?? []) as { peran: string }[]
      setJml({ guru: r.filter((x) => x.peran === 'guru').length, menunggu: r.filter((x) => x.peran !== 'guru').length, siswa: t.count ?? 0 })
    })
  }, [])
  const baris = [
    { label: 'Guru (Admin)', n: jml.guru, warna: 'text-[#2F6FD0]', tab: 'akun' as TabId },
    { label: 'Menunggu', n: jml.menunggu, warna: 'text-[#3E8E2F]', tab: 'akun' as TabId },
    { label: 'Siswa (kode akses)', n: jml.siswa, warna: 'text-[#E07B16]', tab: 'akun' as TabId },
  ]
  return (
    <Card judul="Manajemen Pengguna" icon={Users}>
      <div className="space-y-2">
        {baris.map((b) => (
          <div key={b.label} className="flex items-center gap-3 text-[15px]">
            <UserRound size={22} className={b.warna} />
            <span className="flex-1 font-semibold">{b.label}</span>
            <span className="w-16">{b.n} akun</span>
            <button onClick={() => keTab(b.tab)} className="btn-ghost min-h-[34px] px-4 py-1">Kelola</button>
          </div>
        ))}
      </div>
    </Card>
  )
}

function KartuBackup() {
  return (
    <Card judul="Backup & Pemulihan Data" sub="Simpan cadangan data sistem secara berkala." icon={DatabaseBackup}>
      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" disabled title="Tersedia pada Tahap 8"><Download size={18} /> Backup Sekarang</button>
        <button className="btn-ghost" disabled title="Tersedia pada Tahap 8"><RotateCcw size={18} /> Pulihkan Data</button>
      </div>
      <p className="mt-2 text-xs text-forest/60">Fitur ini aktif pada Tahap 8.</p>
    </Card>
  )
}

function KartuKeamanan() {
  const item = [
    { icon: Lock, teks: 'Login guru dengan email & kata sandi', aktif: supabaseSiap },
    { icon: KeyRound, teks: 'Akses dibatasi sesuai peran (Guru, Siswa)', aktif: supabaseSiap },
    { icon: History, teks: 'Riwayat aktivitas pengguna (log aktivitas)', aktif: supabaseSiap },
  ]
  return (
    <Card judul="Keamanan Aplikasi" icon={ShieldCheck}>
      <ul className="space-y-2.5">
        {item.map((i) => (
          <li key={i.teks} className="flex items-center gap-3 text-[15px]">
            <i.icon size={20} className="shrink-0 text-[#1B5E20]" />
            <span className="flex-1">{i.teks}</span>
            <span className={clsx('rounded-full px-2.5 py-0.5 text-xs font-bold', i.aktif ? 'bg-[#2E7D32] text-white' : 'bg-cream text-forest/60')}>{i.aktif ? 'Aktif' : 'Menunggu database'}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function Dialog({ judul, onTutup, children }: { judul: string; onTutup: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-3" onClick={onTutup}>
      <div className="card max-h-[92vh] w-full max-w-3xl overflow-y-auto p-5 sm:p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={judul}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold">{judul}</h2>
          <button onClick={onTutup} className="rounded-lg p-2 hover:bg-cream" aria-label="Tutup"><X size={22} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function Pengaturan() {
  const [tab, setTab] = useState<TabId>('umum')
  const [ubah, setUbah] = useState<null | 'sekolah' | 'guru'>(null)
  return (
    <>
      <PageHeader icon={Settings} judul="Pengaturan Aplikasi" sub="Kelola profil sekolah, akun pengguna, penilaian, keamanan, dan data sistem Nexus Biologi." />
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {TAB.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={clsx('flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-2xl px-5 text-[16px] shadow-[0_2px_8px_rgba(18,61,44,0.07)] transition',
              tab === t.id ? 'bg-gradient-to-b from-[#2E7D32] to-[#1B5E20] font-semibold text-white' : 'border border-[#ECE5D3] bg-white hover:bg-[#F6F3EA]')}>
            <t.icon size={22} strokeWidth={1.7} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'umum' && (
        <div className="space-y-5">
          <div className="grid gap-5 xl:grid-cols-2">
            <KartuIdentitas onUbah={() => setUbah('sekolah')} />
            <KartuGuru onUbah={() => setUbah('guru')} />
          </div>
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <KartuBobot />
            <div className="space-y-5"><KartuKkm /><KartuKeamanan /></div>
            <div className="space-y-5 lg:col-span-2 xl:col-span-1"><KartuPengguna keTab={setTab} /><KartuBackup /></div>
          </div>
        </div>
      )}
      {tab === 'akun' && <Card judul="Manajemen Pengguna" icon={Users}><ManajemenAkun /></Card>}
      {tab === 'penilaian' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <KartuBobot />
          <div className="space-y-5">
            <KartuKkm />
            <Card judul="Predikat & Pembulatan" icon={SlidersHorizontal}>
              <Kosong teks="Pengaturan predikat (A, B, C, D) dan pembulatan nilai dibuat pada Tahap 6. Bawaan: A ≥ 90, B ≥ 80, C ≥ 70, D < 70." />
            </Card>
          </div>
        </div>
      )}
      {tab === 'backup' && <KartuBackup />}
      {tab === 'keamanan' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card judul="Akun & Kata Sandi" icon={KeyRound}><Keamanan /></Card>
          <KartuKeamanan />
        </div>
      )}
      {tab === 'aktivitas' && <Card judul="Riwayat Aktivitas" icon={History}><RiwayatAktivitas /></Card>}
      {tab === 'demo' && <Card judul="Data Demo" icon={FlaskConical}><DataDemo /></Card>}

      {ubah === 'sekolah' && <Dialog judul="Ubah Identitas Sekolah" onTutup={() => setUbah(null)}><ProfilSekolah /></Dialog>}
      {ubah === 'guru' && <Dialog judul="Ubah Profil Guru" onTutup={() => setUbah(null)}><ProfilGuru /></Dialog>}
    </>
  )
}
