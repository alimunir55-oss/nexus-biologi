import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import banner from '../../assets/ref/banner.webp'

// Kepala halaman bergaya referensi: ikon besar, judul serif, latar DNA & daun di kanan.
export function PageHeader({ icon: Icon, judul, sub, aksi }: { icon: LucideIcon; judul: string; sub?: string; aksi?: ReactNode }) {
  return (
    <div className="relative mb-5 overflow-hidden rounded-[22px] bg-[#FAF7EF]">
      <img src={banner} alt="" aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[52%] object-cover object-right md:block [mask-image:linear-gradient(to_right,transparent,black_45%)]" />
      <div className="relative flex flex-wrap items-center gap-4 px-2 py-4 sm:px-4 sm:py-5">
        <Icon size={56} strokeWidth={1.5} className="shrink-0 text-[#1B5E20]" />
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-[28px] font-bold leading-tight sm:text-[36px]">{judul}</h1>
          {sub && <p className="mt-0.5 text-[15px] text-forest/85 sm:text-[17px]">{sub}</p>}
        </div>
        {aksi}
      </div>
    </div>
  )
}
