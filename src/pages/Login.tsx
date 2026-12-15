import { Eye, EyeOff, KeyRound, Loader2, LogIn, Mail, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { DnaHelix, Leaf, LogoMark, Microscope, Sprig } from '../components/ornaments'
import { pesanError, supabase } from '../lib/supabase'

type Tab = 'masuk' | 'daftar' | 'lupa'

export default function Login() {
  const [tab, setTab] = useState<Tab>('masuk')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nama, setNama] = useState('')
  const [lihat, setLihat] = useState(false)
  const [proses, setProses] = useState(false)
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null)

  async function kirim(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setPesan(null)
    if (!/^\S+@\S+\.\S+$/.test(email)) return setPesan({ ok: false, teks: 'Format email belum benar.' })
    if (tab !== 'lupa' && password.length < 8) return setPesan({ ok: false, teks: 'Password minimal 8 karakter.' })
    if (tab === 'daftar' && nama.trim().length < 3) return setPesan({ ok: false, teks: 'Isi nama lengkap Anda.' })
    setProses(true)
    try {
      if (tab === 'masuk') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else if (tab === 'daftar') {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { data: { nama_lengkap: nama.trim() }, emailRedirectTo: window.location.origin + window.location.pathname },
        })
        if (error) throw error
        if (!data.session) setPesan({ ok: true, teks: 'Akun dibuat. Buka email Anda dan klik tautan konfirmasi, lalu masuk di sini.' })
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + window.location.pathname + '#/pengaturan' })
        if (error) throw error
        setPesan({ ok: true, teks: 'Tautan untuk mengatur ulang password sudah dikirim ke email Anda.' })
      }
    } catch (err) {
      setPesan({ ok: false, teks: pesanError(err) })
    } finally {
      setProses(false)
    }
  }

  return (
    <div className="grid min-h-full lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-forest via-deep to-forest p-12 text-white lg:flex lg:flex-col">
        <DnaHelix className="pointer-events-none absolute -right-24 top-24 w-[720px] rotate-[-18deg]" opacity={0.45} />
        <Leaf className="pointer-events-none absolute -left-8 -top-6 w-40 opacity-40" rotate={140} />
        <div className="relative flex items-center gap-4">
          <LogoMark className="h-20 w-16" />
          <div>
            <div className="font-serif text-4xl font-bold leading-none text-gold-soft">Nexus Biologi</div>
            <div className="mt-1 text-white/75">Sistem Manajemen Pembelajaran Biologi SMA</div>
          </div>
        </div>
        <div className="relative mt-auto max-w-md">
          <h2 className="font-serif text-3xl font-bold leading-tight">Presensi, jurnal, dan nilai dalam satu tempat.</h2>
          <p className="mt-3 text-white/75">Untuk kelas X, XI, dan XII, tersimpan aman dan bisa dipakai dari tahun ke tahun.</p>
        </div>
        <div className="pointer-events-none relative mt-8 flex h-40 items-end gap-2">
          <Sprig className="w-32" /><Microscope className="w-24" /><Sprig className="w-28 -scale-x-100 opacity-70" />
        </div>
      </div>

      <div className="flex items-center justify-center bg-ivory p-5">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <LogoMark className="h-14 w-11" />
            <div className="font-serif text-2xl font-bold">Nexus Biologi</div>
          </div>
          <div className="card p-6 sm:p-8">
            <h1 className="font-serif text-2xl font-bold">
              {tab === 'masuk' ? 'Masuk sebagai Guru' : tab === 'daftar' ? 'Buat Akun Guru' : 'Lupa Password'}
            </h1>
            <p className="mt-1 text-sm text-forest/70">
              {tab === 'masuk' ? 'Gunakan email dan password akun guru.'
                : tab === 'daftar' ? 'Akun pertama yang dibuat otomatis menjadi admin utama.'
                : 'Masukkan email akun guru untuk menerima tautan atur ulang.'}
            </p>
            <form onSubmit={kirim} className="mt-6 space-y-4" noValidate>
              {tab === 'daftar' && (
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold">Nama lengkap</span>
                  <input className="field w-full font-normal" value={nama} onChange={(e) => setNama(e.target.value)} autoComplete="name" />
                </label>
              )}
              <label className="block">
                <span className="mb-1 block text-sm font-semibold">Email</span>
                <span className="field flex w-full items-center gap-2 font-normal">
                  <Mail size={18} className="text-deep" />
                  <input type="email" className="flex-1 bg-transparent text-base focus:outline-none" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                </span>
              </label>
              {tab !== 'lupa' && (
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold">Password</span>
                  <span className="field flex w-full items-center gap-2 font-normal">
                    <KeyRound size={18} className="text-deep" />
                    <input type={lihat ? 'text' : 'password'} className="flex-1 bg-transparent text-base focus:outline-none" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={tab === 'daftar' ? 'new-password' : 'current-password'} />
                    <button type="button" onClick={() => setLihat(!lihat)} aria-label={lihat ? 'Sembunyikan password' : 'Tampilkan password'}>
                      {lihat ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </span>
                </label>
              )}
              {pesan && <p className={pesan.ok ? 'rounded-xl bg-[#E4F2E1] p-3 text-sm' : 'rounded-xl bg-[#FCE4E8] p-3 text-sm text-[#8A1C2B]'}>{pesan.teks}</p>}
              <button className="btn-primary w-full" disabled={proses}>
                {proses ? <Loader2 size={18} className="animate-spin" /> : tab === 'daftar' ? <UserPlus size={18} /> : <LogIn size={18} />}
                {tab === 'masuk' ? 'Masuk' : tab === 'daftar' ? 'Buat Akun' : 'Kirim Tautan'}
              </button>
            </form>
            <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
              {tab !== 'masuk' && <button className="font-semibold text-deep underline-offset-2 hover:underline" onClick={() => { setTab('masuk'); setPesan(null) }}>Kembali ke Masuk</button>}
              {tab === 'masuk' && <button className="font-semibold text-deep underline-offset-2 hover:underline" onClick={() => { setTab('lupa'); setPesan(null) }}>Lupa password?</button>}
              {tab === 'masuk' && <button className="font-semibold text-deep underline-offset-2 hover:underline" onClick={() => { setTab('daftar'); setPesan(null) }}>Buat akun guru</button>}
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-forest/60">Siswa? Gunakan <a className="underline" href="#/portal">Portal Siswa</a> dengan kode akses dari guru.</p>
        </div>
      </div>
    </div>
  )
}
