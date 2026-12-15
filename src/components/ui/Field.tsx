import type { InputHTMLAttributes, ReactNode } from 'react'

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-[#B4232F]">{error}</span> : hint && <span className="mt-1 block text-xs text-forest/60">{hint}</span>}
    </label>
  )
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={'field w-full text-base font-normal sm:text-sm ' + (props.className ?? '')} />
}
