import type { LucideIcon } from 'lucide-react'
import { Hammer } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'

export default function Placeholder({ icon, judul, sub, tahap, fitur }: { icon: LucideIcon; judul: string; sub: string; tahap: number; fitur: string[] }) {
  return (
    <>
      <PageHeader icon={icon} judul={judul} sub={sub} />
      <Card judul={`Dibangun pada Tahap ${tahap}`} icon={Hammer} sub="Halaman ini sudah punya tempat di menu, isinya menyusul sesuai urutan tahap.">
        <ul className="grid gap-2 sm:grid-cols-2">
          {fitur.map((f) => <li key={f} className="flex items-center gap-2 rounded-xl bg-ivory px-3 py-2 text-sm"><span className="h-2 w-2 rounded-full bg-botanic" />{f}</li>)}
        </ul>
      </Card>
    </>
  )
}
