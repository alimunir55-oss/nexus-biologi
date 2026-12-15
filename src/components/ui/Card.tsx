import clsx from 'clsx'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function Card({ judul, sub, icon: Icon, aksi, children, className }: {
  judul?: string; sub?: string; icon?: LucideIcon; aksi?: ReactNode; children: ReactNode; className?: string
}) {
  return (
    <section className={clsx('card p-5', className)}>
      {judul && (
        <div className="mb-4 flex items-start gap-3">
          {Icon && <Icon size={34} strokeWidth={1.6} className="shrink-0 text-[#1B5E20]" />}
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-[20px] font-bold leading-tight sm:text-[22px]">{judul}</h2>
            {sub && <p className="text-sm text-forest/75">{sub}</p>}
          </div>
          {aksi}
        </div>
      )}
      {children}
    </section>
  )
}

export function StatCard({ icon: Icon, label, nilai, ket, className }: { icon: LucideIcon; label: string; nilai: ReactNode; ket?: ReactNode; className?: string }) {
  return (
    <div className={clsx(className, 'card flex flex-col items-start gap-2 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-5')}>
      <Icon className="h-11 w-11 shrink-0 text-[#1B5E20] sm:h-14 sm:w-14 2xl:h-16 2xl:w-16" strokeWidth={1.4} />
      <div className="min-w-0">
        <div className="whitespace-nowrap text-[15px] leading-tight sm:text-[17px] 2xl:text-[19px]">{label}</div>
        <div className="font-serif text-[28px] font-bold leading-tight sm:text-[34px] 2xl:text-[40px]">{nilai}</div>
        {ket && <div className="text-xs sm:whitespace-nowrap text-forest/80 sm:text-sm">{ket}</div>}
      </div>
    </div>
  )
}

export function Kosong({ teks }: { teks: string }) {
  return <div className="grid min-h-40 place-items-center rounded-xl border border-dashed border-cream bg-ivory/60 p-6 text-center text-sm text-forest/60">{teks}</div>
}
