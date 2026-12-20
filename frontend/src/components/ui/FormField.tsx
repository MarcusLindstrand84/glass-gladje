import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'

const fieldClass =
  'mt-1.5 w-full rounded-xl border border-charcoal/10 px-3 py-2.5 bg-off-white'

type FieldProps = {
  label: string
  className?: string
  children: ReactNode
}

export function Field({ label, className = '', children }: FieldProps) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="font-medium">{label}</span>
      {children}
    </label>
  )
}

export function TextInput({
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${fieldClass} ${className}`} {...props} />
}

export function SelectInput({
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${fieldClass} ${className}`} {...props}>
      {children}
    </select>
  )
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return <p className="text-sm text-red-700">{message}</p>
}
