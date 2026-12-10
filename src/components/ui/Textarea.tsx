import { clsx } from 'clsx'

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={clsx('w-full px-4 py-3 border border-yb-line rounded-xl text-[14px] bg-white text-yb-ink outline-none focus:border-yb-600 focus:shadow-glow transition-all placeholder:text-yb-slate-400 resize-y leading-relaxed min-h-[110px]', className)}
      {...props}
    />
  )
}
