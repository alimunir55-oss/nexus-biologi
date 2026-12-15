import clsx from 'clsx'
import { ChevronRight, ExternalLink, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../../assets/ref/logo.webp'
import bawah from '../../assets/ref/sidebar-bawah.webp'
import { NAV } from './nav'

export function Sidebar({ open, onClose, tutupDesktop }: { open: boolean; onClose: () => void; tutupDesktop: boolean }) {
  const loc = useLocation()
  const [buka, setBuka] = useState<string | null>(() => NAV.find((n) => n.anak && loc.pathname.startsWith(n.to))?.to ?? null)

  return (
    <>
      <div
        className={clsx('fixed inset-0 z-30 bg-black/40 transition-opacity lg:hidden', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={onClose}
      />
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-[290px] flex-col overflow-hidden bg-gradient-to-b from-[#032C16] via-[#0A3A21] to-[#0D3D26] text-white shadow-xl transition-transform',
          open ? 'translate-x-0' : '-translate-x-full',
          tutupDesktop ? 'lg:-translate-x-full' : 'lg:translate-x-0',
        )}
      >
        {/* Gambar mikroskop & tanaman di bawah */}
        <img src={bawah} alt="" aria-hidden className="pointer-events-none absolute bottom-0 left-0 w-full select-none [mask-image:linear-gradient(to_bottom,transparent,black_28%)]" />

        <div className="relative flex items-start px-5 pb-3 pt-5">
          <img src={logo} alt="Nexus Biologi — Sistem Manajemen Pembelajaran Biologi SMA" className="pudar-tepi w-[230px] select-none" />
          <button onClick={onClose} className="absolute right-3 top-3 rounded-lg p-2 text-white/80 hover:bg-white/10 lg:hidden" aria-label="Tutup menu">
            <X size={22} />
          </button>
        </div>
        <div className="mx-6 mb-3 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

        <nav className="relative z-10 flex-1 space-y-1 overflow-y-auto px-4 pb-48">
          {NAV.map((n) => {
            const aktifInduk = n.to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(n.to)
            const kelasItem = (aktif: boolean) => clsx(
              'flex w-full items-center gap-3.5 rounded-xl px-4 py-2.5 text-[17px] transition',
              aktif ? 'bg-gradient-to-r from-[#F3DE9C] via-[#E4C46F] to-[#C9A44C] font-semibold text-forest shadow-[0_4px_14px_rgba(201,164,76,0.35)]' : 'text-white/90 hover:bg-white/[0.07]',
            )
            if (n.anak) {
              const terbuka = buka === n.to
              return (
                <div key={n.to}>
                  <button onClick={() => setBuka(terbuka ? null : n.to)} className={clsx(kelasItem(false), aktifInduk && 'bg-white/[0.08]')}>
                    <n.icon size={25} strokeWidth={1.6} className="shrink-0" />
                    <span className="flex-1 text-left">{n.label}</span>
                    <ChevronRight size={18} className={clsx('transition', terbuka && 'rotate-90')} />
                  </button>
                  {terbuka && (
                    <div className="ml-10 mt-1 space-y-0.5 border-l border-gold/30 pl-3">
                      {n.anak.map((a) => (
                        <NavLink key={a.to} to={a.to} end onClick={onClose}
                          className={({ isActive }) => clsx('block rounded-lg px-3 py-2 text-[15px]', isActive ? 'bg-gradient-to-r from-[#F3DE9C] to-[#C9A44C] font-semibold text-forest' : 'text-white/80 hover:bg-white/[0.07] hover:text-white')}>
                          {a.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )
            }
            return (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} onClick={onClose} className={({ isActive }) => kelasItem(isActive)}>
                <n.icon size={25} strokeWidth={1.6} className="shrink-0" />
                {n.label}
              </NavLink>
            )
          })}
          <Link to="/portal" target="_blank" className="mt-2 flex items-center gap-3.5 rounded-xl px-4 py-2.5 text-[15px] text-white/75 hover:bg-white/[0.07]">
            <ExternalLink size={20} strokeWidth={1.6} /> Portal Siswa
          </Link>
        </nav>
      </aside>
    </>
  )
}
