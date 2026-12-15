import { useEffect, useState } from 'react'
import { supabase } from './supabase'

/** Tautan sementara (1 jam) untuk berkas privat di Supabase Storage. */
export function useBerkasUrl(bucket: string, path: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let batal = false
    if (!supabase || !path) { setUrl(null); return }
    supabase.storage.from(bucket).createSignedUrl(path, 3600).then(({ data }) => { if (!batal) setUrl(data?.signedUrl ?? null) })
    return () => { batal = true }
  }, [bucket, path])
  return url
}

const MAKS: Record<string, number> = { profil: 2 * 1024 * 1024, lampiran: 5 * 1024 * 1024, jurnal: 5 * 1024 * 1024 }

export async function unggahBerkas(bucket: 'profil' | 'lampiran' | 'jurnal', folder: string, file: File) {
  if (!supabase) throw new Error('Database belum tersambung.')
  if (file.size > MAKS[bucket]) throw new Error(`Ukuran berkas maksimal ${MAKS[bucket] / 1024 / 1024} MB.`)
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw error
  return path
}
