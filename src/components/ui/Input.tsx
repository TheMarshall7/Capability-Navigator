import { clsx } from 'clsx'

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx('w-full px-4 py-3 border border-yb-line rounded-xl text-[15px] bg-white text-yb-ink outline-none focus:border-yb-600 focus:shadow-glow transition-all placeholder:text-yb-slate-400', className)}
      {...props}
    />
  )
}
