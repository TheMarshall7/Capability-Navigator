'use client'
// Two safety nets for the whole site: counts crashes in the anonymous usage events, and
// tells the person when a change didn't save to their account.
import { useEffect, useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { SAVE_FAILED, trackError } from '@/lib/track-error'

export function ErrorWatch() {
  const [saveFailed, setSaveFailed] = useState(false)
  useEffect(() => {
    const crash = (e: ErrorEvent) => trackError(e.error, 'window')
    const rejected = (e: PromiseRejectionEvent) => trackError(e.reason, 'promise')
    const unsaved = () => { setSaveFailed(true); trackError({ name: 'SaveFailed' }, 'save') }
    window.addEventListener('error', crash)
    window.addEventListener('unhandledrejection', rejected)
    window.addEventListener(SAVE_FAILED, unsaved)
    return () => {
      window.removeEventListener('error', crash)
      window.removeEventListener('unhandledrejection', rejected)
      window.removeEventListener(SAVE_FAILED, unsaved)
    }
  }, [])

  if (!saveFailed) return null
  return (
    <div role="alert" className="fixed bottom-4 left-1/2 z-[110] flex w-[calc(100%-2rem)] max-w-[460px] -translate-x-1/2 items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[14px] text-amber-900 shadow-lg">
      <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
      <div className="flex-1">Your last change didn’t save to your account. Check your connection, then make the change again.</div>
      <button type="button" aria-label="Dismiss" onClick={() => setSaveFailed(false)} className="cursor-pointer border-none bg-transparent p-0 text-amber-900"><X className="h-4 w-4" /></button>
    </div>
  )
}
