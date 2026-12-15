import { Hourglass, Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAuth } from '../../lib/auth'
import { supabaseSiap } from '../../lib/supabase'
import Login from '../../pages/Login'

// Pintu masuk halaman guru: wajib login bila database sudah tersambung.
export function Gerbang({ children }: { children: ReactNode }) {
  const { memuat, session, profil, keluar } = useAuth()
  if (!supabaseSiap) return <>{children}</> // pratinjau tanpa database: mode demo
  if (memuat) return <div className="grid min-h-full place-items-center"><Loader2 className="animate-spin text-deep" size={36} /></div>
  if (!session) return <Login />
  if (!profil) return <div className="grid min-h-full place-items-center"><Loader2 className="animate-spin text-deep" size={36} /></div>
  if (profil.peran !== 'guru') {
    return (
      <div className="grid min-h-full place-items-center p-4">
        <div className="card max-w-md p-8 text-center">
          <Hourglass className="mx-auto text-gold" size={40} />
          <h1 className="mt-3 font-serif text-2xl font-bold">Akun menunggu persetujuan</h1>
          <p className="mt-2 text-sm text-forest/70">Akun ini belum memiliki akses guru. Admin utama dapat menyetujuinya di menu Pengaturan → Manajemen Akun.</p>
          <button className="btn-ghost mt-5" onClick={keluar}>Keluar</button>
        </div>
      </div>
    )
  }
  return <>{children}</>
}
