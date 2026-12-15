import clsx from 'clsx'
import { CheckCircle2, XCircle } from 'lucide-react'
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type Jenis = 'sukses' | 'gagal'
interface Item { id: number; jenis: Jenis; teks: string }
const Ctx = createContext<(teks: string, jenis?: Jenis) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([])
  const tampil = useCallback((teks: string, jenis: Jenis = 'sukses') => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x, { id, jenis, teks }])
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), jenis === 'gagal' ? 7000 : 3500)
  }, [])
  return (
    <Ctx.Provider value={tampil}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6" aria-live="polite">
        {items.map((i) => (
          <div key={i.id} className={clsx('pointer-events-auto flex max-w-md items-start gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg', i.jenis === 'sukses' ? 'bg-deep' : 'bg-[#B4232F]')}>
            {i.jenis === 'sukses' ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <XCircle size={18} className="mt-0.5 shrink-0" />}
            {i.teks}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}
export const useToast = () => useContext(Ctx)
