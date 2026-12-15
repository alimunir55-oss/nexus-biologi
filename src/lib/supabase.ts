import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Alamat & kunci PUBLIK Supabase (aman berada di aplikasi).
// Kunci rahasia (service_role/secret) TIDAK PERNAH dipakai di aplikasi ini.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseSiap = Boolean(url && key)
export const supabase: SupabaseClient | null = supabaseSiap ? createClient(url!, key!) : null

export function db(): SupabaseClient {
  if (!supabase) throw new Error('Database belum tersambung.')
  return supabase
}

/** Ubah pesan error teknis menjadi kalimat yang mudah dipahami. */
export function pesanError(e: unknown): string {
  const m = (e as { message?: string })?.message ?? String(e)
  if (/Invalid login credentials/i.test(m)) return 'Email atau password salah.'
  if (/Email not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Silakan buka email Anda dan klik tautan konfirmasi.'
  if (/User already registered/i.test(m)) return 'Email ini sudah terdaftar. Silakan masuk.'
  if (/Password should be at least/i.test(m)) return 'Password minimal 8 karakter.'
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Tidak dapat terhubung ke server. Periksa koneksi internet.'
  if (/row-level security|permission denied/i.test(m)) return 'Akun Anda tidak memiliki izin untuk tindakan ini.'
  if (/duplicate key/i.test(m)) return 'Data yang sama sudah ada.'
  return m
}

export async function catatAktivitas(jenis: string, aksi: string, judul: string, detail?: Record<string, unknown>) {
  if (!supabase) return
  await supabase.from('activity_logs').insert({ jenis, aksi, judul, detail: detail ?? null })
}
