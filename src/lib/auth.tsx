import type { Session } from '@supabase/supabase-js'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from './supabase'

export interface Profil {
  id: string
  nama_lengkap: string
  gelar: string | null
  nip: string | null
  sapaan: string
  jabatan: string
  foto_path: string | null
  peran: 'guru' | 'menunggu'
}

interface AuthState {
  memuat: boolean
  session: Session | null
  profil: Profil | null
  muatUlangProfil: () => Promise<void>
  keluar: () => Promise<void>
}

const Ctx = createContext<AuthState>({ memuat: false, session: null, profil: null, muatUlangProfil: async () => {}, keluar: async () => {} })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [memuat, setMemuat] = useState(Boolean(supabase))
  const [session, setSession] = useState<Session | null>(null)
  const [profil, setProfil] = useState<Profil | null>(null)

  const ambilProfil = useCallback(async (uid: string | undefined) => {
    if (!supabase || !uid) { setProfil(null); return }
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
    setProfil((data as Profil) ?? null)
  }, [])

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await ambilProfil(data.session?.user.id)
      setMemuat(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      // ditunda agar tidak memanggil Supabase di dalam callback auth
      setTimeout(() => ambilProfil(s?.user.id), 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [ambilProfil])

  const value: AuthState = {
    memuat, session, profil,
    muatUlangProfil: () => ambilProfil(session?.user.id),
    keluar: async () => { await supabase?.auth.signOut() },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
