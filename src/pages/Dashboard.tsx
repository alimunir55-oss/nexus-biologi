import clsx from 'clsx'
import {
  Award, BarChart3, BookOpen, CalendarCheck, CalendarDays, CalendarRange, ClipboardList, Layers, PieChart as PieIcon,
  Settings, Table2, TrendingUp, Users,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, Kosong, StatCard } from '../components/ui/Card'
import daunHero from '../assets/ref/daun-hero.webp'
import hero from '../assets/ref/hero.webp'
import { useApp } from '../lib/app-context'
import { PREDIKAT_DEFAULT, STATUS_PRESENSI, URUTAN_STATUS } from '../lib/constants'
import { format1, nilaiAkhirSemua, persenHadir, predikat, rekapPresensi, tingkatSiswa } from '../lib/hitung'
import type { Tingkat } from '../lib/types'

// Warna seri grafik nilai mengikuti gambar referensi (tersedia juga tampilan tabel)
const WARNA_KOMPONEN = ['#6CBF47', '#F6C33F', '#C9B8F2', '#4A9FEA', '#E8848F', '#5BC2B5']
const TINGKAT: Tingkat[] = ['X', 'XI', 'XII']

const AKSES_CEPAT = [
  { label: 'Kelola\nData Siswa', to: '/siswa', icon: Users, bg: 'from-[#EEF6E8] to-[#E2EFD8]', fg: 'text-[#3E8E2F]' },
  { label: 'Input\nPresensi', to: '/presensi', icon: CalendarCheck, bg: 'from-[#F3EEFC] to-[#E9E1FA]', fg: 'text-[#6A45C2]' },
  { label: 'Buat\nJurnal', to: '/jurnal', icon: BookOpen, bg: 'from-[#FDF6E4] to-[#F9EDCF]', fg: 'text-[#B7851B]' },
  { label: 'Input\nPenilaian', to: '/penilaian', icon: ClipboardList, bg: 'from-[#FDEEEF] to-[#FADDE0]', fg: 'text-[#D2384F]' },
  { label: 'Laporan\n& Rekap', to: '/laporan', icon: BarChart3, bg: 'from-[#EAF3FD] to-[#DCEAFB]', fg: 'text-[#2D6FD0]' },
  { label: 'Tahun\nAjaran', to: '/tahun-ajaran', icon: CalendarRange, bg: 'from-[#E9F6F3] to-[#D9EFEA]', fg: 'text-[#1F8572]' },
  { label: 'Pengaturan\nAplikasi', to: '/pengaturan', icon: Settings, bg: 'from-[#F4F4F1] to-[#E9E9E4]', fg: 'text-[#3F4448]' },
]

function waktuRelatif(iso: string) {
  const t = new Date(iso)
  const now = new Date()
  const jam = t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  const selisih = Math.floor((new Date(now.toDateString()).getTime() - new Date(t.toDateString()).getTime()) / 86400000)
  if (selisih === 0) return `Hari ini, ${jam}`
  if (selisih === 1) return `Kemarin, ${jam}`
  return t.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Dashboard() {
  const { data, semester } = useApp()
  const [tabelNilai, setTabelNilai] = useState(false)

  const s = useMemo(() => {
    const tk = tingkatSiswa(data)
    const aktif = data.siswa.filter((x) => x.status === 'aktif')
    const perTingkat = Object.fromEntries(TINGKAT.map((t) => [t, aktif.filter((x) => tk.get(x.id) === t).length])) as Record<Tingkat, number>
    const pertemuan = data.sesi.filter((x) => x.semester === semester).reduce((m, x) => Math.max(m, x.pertemuan), 0)
    const { total: rekap } = rekapPresensi(data, semester)
    const totalCatatan = URUTAN_STATUS.reduce((a, k) => a + rekap[k], 0)
    const akhir = nilaiAkhirSemua(data, semester)
    const daftarAkhir = [...akhir.values()].map((x) => x.akhir).filter((x): x is number => x !== null)
    const rata = daftarAkhir.length ? daftarAkhir.reduce((a, b) => a + b, 0) / daftarAkhir.length : null

    // Rata-rata tiap komponen per tingkat
    const tren = TINGKAT.map((t) => {
      const baris: Record<string, string | number> = { tingkat: `Kelas ${t}` }
      for (const k of data.komponen) {
        const v = aktif.filter((x) => tk.get(x.id) === t).map((x) => akhir.get(x.id)?.komponen[k.id]).filter((v): v is number => v !== undefined)
        baris[k.nama] = v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : 0
      }
      return baris
    })

    const distPredikat = PREDIKAT_DEFAULT.map((p) => ({ nama: `${p.huruf} (${p.label})`, jumlah: daftarAkhir.filter((n) => predikat(n).huruf === p.huruf).length }))
    return { aktif, perTingkat, pertemuan, rekap, totalCatatan, rata, tren, distPredikat, adaNilai: daftarAkhir.length > 0 }
  }, [data, semester])

  const persen = persenHadir(s.rekap)
  const donut = URUTAN_STATUS.map((k) => ({ k, nama: STATUS_PRESENSI[k].label, nilai: s.rekap[k] }))
  const sapaan = data.sekolah.sapaan
  const kelasAktif = TINGKAT.filter((t) => s.perTingkat[t] > 0).join(', ')

  return (
    <div className="space-y-5">
      {/* Sambutan */}
      <section className="relative -mx-4 -mt-4 overflow-hidden px-4 pb-2 pt-5 lg:-mx-6 lg:px-6">
        <img src={hero} alt="" aria-hidden className="pointer-events-none absolute inset-y-0 right-0 h-full w-[70%] object-cover object-left md:w-[58%] [mask-image:linear-gradient(to_right,transparent,black_30%)]" />
        <div className="relative flex items-start gap-3 py-3 sm:gap-5 sm:py-5">
          <img src={daunHero} alt="" aria-hidden className="pudar-tepi hidden h-28 w-auto shrink-0 mix-blend-multiply sm:block" />
          <div>
            <h1 className="font-serif text-[30px] font-bold leading-[1.12] sm:text-[44px]">
              Selamat Datang,<br />{sapaan} {data.sekolah.namaGuru}
            </h1>
            <p className="mt-2 max-w-[520px] text-[15px] leading-snug sm:text-[18px]">
              Kelola pembelajaran Biologi kelas X, XI, dan XII secara terintegrasi, efektif, dan berkelanjutan.
            </p>
          </div>
        </div>
      </section>

      {/* Statistik */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard icon={Users} label="Total Siswa" nilai={s.aktif.length} ket={s.aktif.length ? `X ${s.perTingkat.X} · XI ${s.perTingkat.XI} · XII ${s.perTingkat.XII}` : undefined} />
        <StatCard icon={Layers} label="Jumlah Kelas" nilai={data.rombel.length} />
        <StatCard icon={BookOpen} label="Kelas Aktif" nilai={<span className="whitespace-nowrap text-[24px] 2xl:text-[30px]">{kelasAktif || '–'}</span>} />
        <StatCard icon={CalendarDays} label="Pertemuan" nilai={s.pertemuan} ket={`(Semester ${semester})`} />
        <StatCard icon={Award} label="Rata-rata Nilai" nilai={s.rata === null ? '–' : format1(s.rata)} ket={s.rata === null ? 'Belum ada nilai' : `(${predikat(s.rata).label})`} className="col-span-2 lg:col-span-1" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {/* Tren nilai */}
        <Card judul="Tren Nilai Kelas" sub="(Rata-rata per Komponen)" icon={TrendingUp}
          aksi={
            <button onClick={() => setTabelNilai(!tabelNilai)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-deep hover:bg-ivory" aria-pressed={tabelNilai}>
              <Table2 size={14} /> {tabelNilai ? 'Grafik' : 'Tabel'}
            </button>
          }>
          {!s.adaNilai ? <Kosong teks="Belum ada nilai pada semester ini." /> : (
            <>
              <div className="mb-3 flex flex-wrap gap-1.5 text-[13px]">
                {data.komponen.map((k, i) => (
                  <span key={k.id} className="flex items-center gap-1.5 rounded-lg bg-[#F6F3EA] px-2 py-1"><span className="h-3 w-3 rounded-full" style={{ background: WARNA_KOMPONEN[i % WARNA_KOMPONEN.length] }} />{k.nama}</span>
                ))}
              </div>
              {tabelNilai ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-cream text-left"><th className="py-2">Tingkat</th>{data.komponen.map((k) => <th key={k.id} className="py-2 text-right">{k.nama}</th>)}</tr></thead>
                    <tbody>{s.tren.map((b) => <tr key={b.tingkat} className="border-b border-cream/60"><td className="py-2">{b.tingkat}</td>{data.komponen.map((k) => <td key={k.id} className="py-2 text-right tabular-nums">{format1(b[k.nama] as number)}</td>)}</tr>)}</tbody>
                  </table>
                </div>
              ) : (
                <div className="h-56">
                  <ResponsiveContainer>
                    <BarChart data={s.tren} barGap={2} barCategoryGap="22%">
                      <CartesianGrid vertical={false} stroke="#EFE8D8" />
                      <XAxis dataKey="tingkat" tickLine={false} axisLine={{ stroke: '#D9D2C0' }} tick={{ fill: '#123D2C', fontSize: 12 }} />
                      <YAxis domain={[70, 100]} ticks={[70, 75, 80, 85, 90, 95, 100]} allowDataOverflow tickLine={false} axisLine={false} tick={{ fill: '#5B7266', fontSize: 11 }} width={30} />
                      <Tooltip cursor={{ fill: '#F8F5EC' }} formatter={(v) => format1(Number(v))} contentStyle={{ borderRadius: 12, borderColor: '#EFE8D8' }} />
                      {data.komponen.map((k, i) => <Bar key={k.id} dataKey={k.nama} fill={WARNA_KOMPONEN[i % WARNA_KOMPONEN.length]} radius={[4, 4, 0, 0]} />)}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          )}
        </Card>

        {/* Rekap kehadiran */}
        <Card judul="Rekap Kehadiran" sub={`(Semester ${semester})`} icon={CalendarCheck}>
          {!s.totalCatatan ? <Kosong teks="Belum ada presensi pada semester ini." /> : (
            <div className="flex flex-col items-center gap-4 sm:flex-row xl:flex-col 2xl:flex-row">
              <div className="relative h-48 w-48 shrink-0">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={donut} dataKey="nilai" nameKey="nama" innerRadius="70%" outerRadius="100%" startAngle={90} endAngle={-270} stroke="#fff" strokeWidth={2}>
                      {donut.map((d) => <Cell key={d.k} fill={STATUS_PRESENSI[d.k].warna} />)}
                    </Pie>
                    <Tooltip formatter={(v) => `${v} catatan`} contentStyle={{ borderRadius: 12, borderColor: '#EFE8D8' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                  <div><div className="font-serif text-3xl font-bold">{format1(persen)}%</div><div className="text-sm">Kehadiran</div></div>
                </div>
              </div>
              <ul className="w-full space-y-2 rounded-2xl bg-[#F7F4EC] p-4 text-[15px] sm:text-base">
                {URUTAN_STATUS.map((k) => (
                  <li key={k} className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ background: STATUS_PRESENSI[k].warna }} />
                    <span className="w-16">{STATUS_PRESENSI[k].label}</span>
                    <span className="flex-1 whitespace-nowrap text-right font-semibold tabular-nums">: {format1((s.rekap[k] / s.totalCatatan) * 100)} %</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        {/* Aktivitas */}
        <Card judul="Aktivitas Terbaru" icon={CalendarCheck} aksi={<Link to="/pengaturan" className="flex items-center gap-1 text-sm font-semibold text-[#1B5E20]">Lihat Semua <ArrowRight size={16} /></Link>}>
          {!data.aktivitas.length ? <Kosong teks="Belum ada aktivitas." /> : (
            <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-0.5 before:bg-gold/40">
              {data.aktivitas.map((a) => {
                const Ic = a.jenis === 'presensi' ? CalendarCheck : a.jenis === 'jurnal' ? BookOpen : a.jenis === 'nilai' ? ClipboardList : a.jenis === 'siswa' ? Users : Settings
                return (
                  <li key={a.id} className="relative flex items-start gap-3 pl-6">
                    <span className="absolute left-0 top-3 h-4 w-4 rounded-full border-2 border-white bg-gold" />
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EAF2E2]"><Ic size={22} className="text-[#1B5E20]" /></span>
                    <div><div className="text-[15px] font-medium">{a.judul}</div><div className="text-xs text-forest/60">{waktuRelatif(a.waktu)}</div></div>
                  </li>
                )
              })}
            </ol>
          )}
        </Card>
      </div>

      {/* Akses cepat */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {AKSES_CEPAT.map((a) => (
          <Link key={a.to} to={a.to} className={clsx('group flex min-h-[132px] flex-col items-center justify-center gap-2 rounded-[20px] border border-white bg-gradient-to-b p-4 text-center shadow-[0_4px_14px_rgba(18,61,44,0.08)] transition hover:-translate-y-0.5 hover:shadow-md', a.bg)}>
            <a.icon size={46} className={a.fg} strokeWidth={1.6} />
            <span className="whitespace-pre-line text-[17px] font-medium leading-tight sm:text-[19px]">{a.label}</span>
          </Link>
        ))}
      </div>

      <Card judul="Distribusi Predikat" sub="Nilai akhir seluruh siswa" icon={PieIcon}>
        {!s.adaNilai ? <Kosong teks="Belum ada nilai akhir." /> : (
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={s.distPredikat} layout="vertical" margin={{ left: 10, right: 30 }}>
                <CartesianGrid horizontal={false} stroke="#EFE8D8" />
                <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: '#5B7266', fontSize: 11 }} allowDecimals={false} />
                <YAxis type="category" dataKey="nama" width={130} tickLine={false} axisLine={false} tick={{ fill: '#123D2C', fontSize: 13 }} />
                <Tooltip cursor={{ fill: '#F8F5EC' }} formatter={(v) => `${v} siswa`} contentStyle={{ borderRadius: 12, borderColor: '#EFE8D8' }} />
                <Bar dataKey="jumlah" fill="#6CBF47" radius={[0, 4, 4, 0]} label={{ position: 'right', fill: '#123D2C', fontSize: 13 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  )
}
