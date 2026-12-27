'use client'
// "Share my result": builds a picture of the person's type, character and top careers, shows
// it, then hands it to the phone's share sheet or downloads it.
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { Download, Share2, X } from 'lucide-react'
import { Btn } from '@/components/ui/Btn'
import { trackEvent } from '@/lib/analytics'
import { drawShareCard } from '@/lib/share-card'
import { CHARACTERS, isTypeCode } from '@/lib/personality/characters'
import { useMyCharacter } from '@/lib/personality/use-my-character'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

const Character3D = dynamic(() => import('@/components/personality/Character3D'), { ssr: false })

const FILE = 'my-youbility-result.png'

export function ShareCard({ type, careers, from }: { type?: string | null; careers: string[]; from: 'quick' | 'report' }) {
  const [open, setOpen] = useState(false)
  const [image, setImage] = useState<{ url: string; file: File } | null>(null)
  const [failed, setFailed] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const def = PERSONALITY_TYPES_ENABLED && isTypeCode(type) ? CHARACTERS[type] : null
  const me = useMyCharacter()
  const look = def && me.type === def.code && me.look ? me.look : def?.look // their own colours and hat
  const key = `${type}|${careers.slice(0, 3).join('|')}`

  useEffect(() => {
    if (!open) return
    let live = true
    setImage(null); setFailed(false)
    // give the 3D character a moment to appear before copying it; without WebGL, draw without it
    const started = Date.now()
    let timer: ReturnType<typeof setTimeout>
    const build = async () => {
      const character = stage.current?.querySelector('canvas') ?? null
      if (def && !character && Date.now() - started < 5000) { timer = setTimeout(build, 250); return }
      try {
        const host = window.location.hostname
        const canvas = await drawShareCard({ type, careers, character, site: host === 'localhost' ? undefined : window.location.host })
        canvas.toBlob(blob => {
          if (!live) return
          if (!blob) { setFailed(true); return }
          setImage({ url: canvas.toDataURL('image/png'), file: new File([blob], FILE, { type: 'image/png' }) })
        }, 'image/png')
      } catch { if (live) setFailed(true) }
    }
    timer = setTimeout(build, def ? 1200 : 0)
    return () => { live = false; clearTimeout(timer) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, key])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!careers.length) return null

  const canShare = !!image && typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [image.file] })
  const share = async () => {
    if (!image) return
    try {
      await navigator.share({ files: [image.file], title: 'My Youbility result' })
      trackEvent('share_card_sent', { from, how: 'share' })
    } catch { /* they closed the share sheet */ }
  }

  return (
    <>
      <Btn variant="outline" onClick={() => { setOpen(true); trackEvent('share_card_open', { from }) }}><Share2 className="h-4 w-4" /> Share my result</Btn>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Your result card" className="card flex max-h-[92vh] w-full max-w-[420px] flex-col p-4" onClick={e => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <div className="font-semibold text-ink">Your result card</div>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="cursor-pointer border-none bg-transparent p-1 text-slate hover:text-ink"><X className="h-5 w-5" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto">
              {image
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={image.url} alt={`${def ? `${def.code}, the ${def.name}. ` : ''}Careers: ${careers.slice(0, 3).join(', ')}`} className="w-full rounded-2xl" />
                : <div className="flex aspect-[4/5] items-center justify-center rounded-2xl bg-canvas text-[14px] text-slate">{failed ? 'We couldn’t make the picture on this device.' : 'Making your card…'}</div>}
            </div>
            <p className="mt-2 text-[12px] text-slate">No name, email or scores are on the card.</p>
            {image && (
              <div className="mt-3 flex flex-wrap gap-2">
                {canShare && <Btn onClick={share}><Share2 className="h-4 w-4" /> Share</Btn>}
                <a href={image.url} download={FILE} onClick={() => trackEvent('share_card_sent', { from, how: 'download' })} className="no-underline"><Btn variant={canShare ? 'outline' : 'primary'}><Download className="h-4 w-4" /> Download</Btn></a>
              </div>
            )}
          </div>
          {/* off-screen copy of their character, kept readable so it can go on the card */}
          {def && !image && (
            <div ref={stage} aria-hidden="true" className="pointer-events-none fixed -left-[2000px] top-0 h-[760px] w-[600px]">
              <Character3D look={look!} action={def.action} still preserve />
            </div>
          )}
        </div>
      )}
    </>
  )
}
