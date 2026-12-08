import { HardDrive } from 'lucide-react'

/** Tells the user when their data is only being saved in this browser (DB table not set up yet). */
export function StorageNote({ mode }: { mode: 'loading' | 'cloud' | 'local' }) {
  if (mode !== 'local') return null
  return (
    <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] leading-relaxed text-amber-900">
      <HardDrive className="mt-0.5 h-4 w-4 flex-shrink-0" />
      <span>Saved on this device only for now. Once cloud saving is switched on, your items will follow you to any device.</span>
    </div>
  )
}
