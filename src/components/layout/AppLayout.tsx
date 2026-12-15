import clsx from 'clsx'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const [open, setOpen] = useState(false) // menu di HP
  const [tutup, setTutup] = useState(false) // sembunyikan sidebar di laptop
  const toggle = () => (window.matchMedia('(min-width: 1024px)').matches ? setTutup(!tutup) : setOpen(true))
  return (
    <div className="min-h-full bg-[#FAF7EF]">
      <Sidebar open={open} onClose={() => setOpen(false)} tutupDesktop={tutup} />
      <div className={clsx('transition-[padding]', tutup ? 'lg:pl-0' : 'lg:pl-[290px]')}>
        <Header onMenu={toggle} />
        <main className="mx-auto max-w-[1520px] px-4 pb-8 pt-4 lg:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
