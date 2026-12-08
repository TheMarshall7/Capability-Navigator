import { clsx } from 'clsx'

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx('w-full px-4 py-3 border border-[#DCE6F5] rounded-xl text-[15px] bg-white text-[#0A2257] outline-none focus:border-[#0061F9] focus:shadow-glow transition-all placeholder:text-[#94A3B8]', className)}
      {...props}
    />
  )
}
