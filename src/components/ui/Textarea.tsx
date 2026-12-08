import { clsx } from 'clsx'

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={clsx('w-full px-4 py-3 border border-[#DCE6F5] rounded-xl text-[14px] bg-white text-[#0A2257] outline-none focus:border-[#0061F9] focus:shadow-glow transition-all placeholder:text-[#94A3B8] resize-y leading-relaxed min-h-[110px]', className)}
      {...props}
    />
  )
}
