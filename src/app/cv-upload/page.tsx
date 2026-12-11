'use client'
import { motion } from 'framer-motion'
import { ArrowRightCircle, ClipboardPaste, FileCheck2, FileText, Lock, ScanSearch, Star, Trash2, UploadCloud } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageGuide } from '@/components/motion/PageGuide'
import { useCallback, useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-browser'
import { Btn } from '@/components/ui/Btn'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useItems } from '@/lib/use-items'
import { MAX_CVS, cvName, loadCvs, type CvMeta, type CvRow } from '@/lib/cvs'
import { trackEvent } from '@/lib/analytics'

export default function CVUploadPage() {
  const [mode, setMode] = useState<'upload' | 'paste'>('upload')
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [pasteText, setPasteText] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const supabase = createClient()
  // up to three CVs: names and the main one are kept in user_items ("cv-meta")
  const metaStore = useItems<CvMeta>('cv-meta')
  const meta: CvMeta = metaStore.items[0]?.data ?? {}
  const [cvs, setCvs] = useState<CvRow[]>([])
  const [loaded, setLoaded] = useState(false)
  const [label, setLabel] = useState('')
  const [makeMain, setMakeMain] = useState(true)
  const [notice, setNotice] = useState('')
  const full = cvs.length >= MAX_CVS

  const refresh = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const r = await loadCvs(supabase, user.id, false)
    setCvs(r.rows)
    setMakeMain(r.rows.length === 0)
    setLoaded(true)
  }, [supabase])
  useEffect(() => { refresh() }, [refresh])

  const saveMeta = async (patch: CvMeta) => {
    const cur = metaStore.items[0]
    const next = { ...(cur?.data ?? {}), ...patch, labels: { ...(cur?.data.labels ?? {}), ...(patch.labels ?? {}) } }
    if (cur) await metaStore.update(cur.id, next)
    else await metaStore.add(next)
  }
  const mainId = cvs.find(r => r.id === meta.mainId)?.id ?? cvs[0]?.id

  const removeCv = async (r: CvRow) => {
    if (!window.confirm(`Delete “${cvName(r, meta)}”? This permanently removes the file and its text.`)) return
    const path = r.file_url?.split('/cv-uploads/')[1]
    if (path) await supabase.storage.from('cv-uploads').remove([decodeURIComponent(path)])
    await supabase.from('cv_uploads').delete().eq('id', r.id)
    const rest = cvs.filter(x => x.id !== r.id)
    const labels = { ...(meta.labels ?? {}) }; delete labels[r.id]
    await saveMeta({ labels, mainId: r.id === mainId ? rest[0]?.id : meta.mainId })
    trackEvent('cv_delete', { left: rest.length })
    setNotice('CV deleted.')
    refresh()
  }
  const reviewCv = (r: CvRow) => {
    for (const k of ['cv-review-text', 'cv-review-data', 'cv-review-highlights', 'cv-review-status']) sessionStorage.removeItem(k)
    router.push(`/cv-review?cv=${r.id}`)
  }

  const handleFile = (f: File) => {
    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
    if (!allowed.includes(f.type)) { setError('Please upload a PDF, Word document, or TXT file.'); return }
    if (f.size > 10 * 1024 * 1024) { setError('File must be under 10MB.'); return }
    setFile(f)
    setError('')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const handleSave = async () => {
    setUploading(true)
    setError('')
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      if (!file && !pasteText.trim()) { router.push(cvs.length ? '/dashboard' : '/questionnaire'); return }
      if (full) { setError(`You can keep up to ${MAX_CVS} CVs. Delete one below to add another.`); setUploading(false); return }

      let extractedText = pasteText
      let fileUrl = ''
      let fileName = 'pasted-text.txt'

      if (file) {
        fileName = file.name
        // Upload file to Supabase Storage
        const filePath = `${user.id}/${Date.now()}-${file.name}`
        const { error: uploadError } = await supabase.storage.from('cv-uploads').upload(filePath, file, { upsert: true })
        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage.from('cv-uploads').getPublicUrl(filePath)
        fileUrl = publicUrl

        // Extract text via API
        const formData = new FormData()
        formData.append('file', file)
        const res = await fetch('/api/cv-extract', { method: 'POST', body: formData })
        if (res.ok) {
          const { text } = await res.json()
          extractedText = text
        }
      }

      if (!extractedText && !file) { setError('Please upload a file or paste your CV text.'); setUploading(false); return }

      // Add it as another CV (up to three)
      const row = { user_id: user.id, file_url: fileUrl, file_name: fileName, extracted_text: extractedText || `[File uploaded: ${fileName}]` }
      let { data: added, error: dbError } = await supabase.from('cv_uploads').insert(row).select('id').single()
      if (dbError?.code === '23505' && cvs[0]) {
        // the database still allows only one CV (migration 012 not run yet): replace it, as before
        const old = cvs[0].file_url?.split('/cv-uploads/')[1]
        if (old) await supabase.storage.from('cv-uploads').remove([decodeURIComponent(old)])
        const upd = await supabase.from('cv_uploads').update(row).eq('id', cvs[0].id).select('id').single()
        added = upd.data; dbError = upd.error
        setNotice('Your CV was replaced: keeping more than one needs a quick database update first.')
      }
      if (dbError) throw new Error(/up to 3/i.test(dbError.message) ? dbError.message : dbError.message || 'Could not save your CV.')
      const isMain = makeMain || cvs.length === 0
      if (added?.id) await saveMeta({ ...(label.trim() ? { labels: { [added.id]: label.trim().slice(0, 40) } } : {}), ...(isMain ? { mainId: added.id } : {}) })
      trackEvent('cv_add', { count: cvs.length + 1, main: isMain })
      setFile(null); setPasteText(''); setLabel('')
      if (!isMain) { setNotice('CV added. Youbility will use it alongside your main CV.'); refresh(); return }

      const text = (extractedText || '').trim()
      const canReview = text.length >= 80
        && !/^\[.*uploaded/i.test(text)
        && !text.startsWith('[PDF')
        && !text.startsWith('[Word')

      if (canReview) {
        sessionStorage.setItem('cv-review-text', text)
        sessionStorage.removeItem('cv-review-data')
        sessionStorage.removeItem('cv-review-highlights')
        sessionStorage.setItem('cv-review-status', 'loading')

        fetch('/api/cv-review', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        })
          .then(async (res) => {
            if (!res.ok) throw new Error('review failed')
            const data = await res.json()
            sessionStorage.setItem('cv-review-data', JSON.stringify(data))
            if (data.highlights) {
              sessionStorage.setItem('cv-review-highlights', JSON.stringify(data.highlights))
            }
            sessionStorage.setItem('cv-review-status', 'done')
          })
          .catch(() => sessionStorage.setItem('cv-review-status', 'error'))

        router.push('/cv-review')
      } else {
        router.push('/questionnaire')
      }
    } catch (err: any) {
      setError(err.message || 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="page-shell-narrow max-w-[600px]">
      <PageHeader
        eyebrow={<>Step 1 of 3</>}
        title={cvs.length ? 'Your CVs' : 'Upload your CV'}
        subtitle={`Your CV is the starting point, not the whole story. You can keep up to ${MAX_CVS}, for example an old one and one for a different kind of job. We use them all as evidence.`}
        className="!mb-6"
      />

      {loaded && cvs.length > 0 && (
        <Card className="mb-6">
          <div className="mb-3 flex items-center justify-between"><div className="font-semibold">Your CVs</div><span className="text-[12.5px] font-semibold text-slate">{cvs.length} of {MAX_CVS}</span></div>
          <div className="space-y-2.5">
            {cvs.map(r => {
              const main = r.id === mainId
              return (
                <motion.div key={r.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl border p-3 ${main ? 'border-brand-300 bg-brand-50/40' : 'border-line bg-white'}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <FileText className="h-5 w-5 flex-shrink-0 text-brand-600" />
                    <input aria-label="Name this CV" defaultValue={meta.labels?.[r.id] ?? ''} placeholder={cvName(r, {})} maxLength={40}
                      onBlur={e => { if ((meta.labels?.[r.id] ?? '') !== e.target.value.trim()) saveMeta({ labels: { [r.id]: e.target.value.trim() } }) }}
                      className="min-w-[160px] flex-1 rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-[14px] font-semibold text-ink outline-none hover:border-line focus:border-brand-400 focus:bg-white" />
                    {main && <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white"><Star className="h-3 w-3" /> Main</span>}
                  </div>
                  <div className="mt-1 pl-7 text-[12px] text-slate">{r.file_name} · added {new Date(r.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  <div className="mt-2 flex flex-wrap gap-2 pl-7">
                    {!main && <Btn size="sm" variant="outline" onClick={async () => { await saveMeta({ mainId: r.id }); setNotice(`“${cvName(r, meta)}” is now your main CV.`) }}><Star className="h-3.5 w-3.5" /> Make main</Btn>}
                    <Btn size="sm" variant="ghost" onClick={() => reviewCv(r)}><ScanSearch className="h-3.5 w-3.5" /> Review</Btn>
                    <Btn size="sm" variant="ghost" onClick={() => removeCv(r)}><Trash2 className="h-3.5 w-3.5" /> Delete</Btn>
                  </div>
                </motion.div>
              )
            })}
          </div>
          <p className="mt-3 text-[12px] text-slate">Your main CV is what CV Builder starts from. Youbility reads all of them, so experience that only appears on an older CV still counts.</p>
          {notice && <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-[13px] font-medium text-emerald-800">{notice}</p>}
        </Card>
      )}

      {full ? (
        <div className="rounded-2xl border border-dashed border-line p-6 text-center text-[14px] text-slate">You have {MAX_CVS} CVs, the most you can keep. Delete one above to add another.</div>
      ) : (<>
      {cvs.length > 0 && <div className="mb-3 font-display text-[18px] font-bold text-ink">Add another CV</div>}

      <PageGuide
        id="cv-upload"
        className="mb-6"
        title="Getting your CV in"
        encouragement="No perfect CV needed, rough is fine."
        steps={[
          { icon: <UploadCloud />, title: 'Drop in your file', text: 'PDF, Word or text. We extract the content automatically, formatting doesn’t matter.' },
          { icon: <ClipboardPaste />, title: 'Or paste the text', text: 'Copy from LinkedIn or anywhere else. Even a rough list of roles works.' },
          { icon: <ScanSearch />, title: 'Get an instant review', text: 'We’ll run a section-by-section CV review while you continue.' },
          { icon: <ArrowRightCircle />, title: 'Move to the questionnaire', text: 'Next, tell us what your CV can’t, your interests, energy and goals.' },
        ]}
      />

      {/* Tab */}
      <div className="flex bg-yb-slate-50 rounded-xl p-1 mb-6">
        {(['upload', 'paste'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className="relative flex-1 py-2.5 rounded-lg text-sm font-semibold cursor-pointer border-none bg-transparent transition-colors"
            style={{ color: mode === m ? 'rgb(var(--yb-ink))' : 'rgb(var(--yb-slate))' }}>
            {mode === m && <motion.span layoutId="upload-mode" className="absolute inset-0 rounded-lg bg-white shadow-card" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative inline-flex items-center gap-1.5">{m === 'upload' ? <><UploadCloud className="h-4 w-4" /> Upload file</> : <><ClipboardPaste className="h-4 w-4" /> Paste text</>}</span>
          </button>
        ))}
      </div>

      {mode === 'upload' ? (
        <>
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className="group relative overflow-hidden border-2 border-dashed rounded-2xl p-14 text-center cursor-pointer transition-all hover:border-yb-200"
            style={{ borderColor: dragging ? 'rgb(var(--yb-600))' : file ? 'rgb(var(--yb-sky))' : 'rgb(var(--yb-line))', background: dragging ? 'rgb(var(--yb-50))' : file ? 'rgb(var(--yb-sky-light))' : '#fff' }}>
            {file ? (
              <>
                <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-sky shadow-card"><FileCheck2 className="h-7 w-7" /></motion.div>
                <div className="font-semibold text-yb-sky mb-1">{file.name}</div>
                <div className="text-sm text-yb-slate">{(file.size / 1024).toFixed(0)}KB · Click to replace</div>
              </>
            ) : (
              <>
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-[0_10px_24px_-10px_rgb(var(--yb-600)/.8)] animate-float"><UploadCloud className="h-7 w-7" /></div>
                <div className="font-semibold mb-2">Drop your CV here or click to browse</div>
                <div className="text-sm text-yb-slate">PDF, DOC, DOCX, or TXT · Max 10MB</div>
              </>
            )}
          </div>
          <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" className="hidden" onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }} />
        </>
      ) : (
        <textarea
          value={pasteText}
          onChange={e => setPasteText(e.target.value)}
          placeholder="Paste your CV text here..."
          className="w-full min-h-[280px] p-4 border border-yb-line rounded-2xl text-sm leading-relaxed resize-y outline-none focus:border-yb-600 transition-colors"
          style={{ fontFamily: 'var(--font-body)' }}
        />
      )}

      {(file || pasteText.trim()) && (
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-ink">Name this CV <span className="font-normal text-slate">(optional)</span></label>
            <Input value={label} onChange={e => setLabel(e.target.value)} maxLength={40} placeholder="e.g. Marketing roles, or Old CV 2021" />
          </div>
          {cvs.length > 0 && (
            <label className="flex cursor-pointer items-center gap-2 pb-2 text-[13.5px] font-medium text-ink">
              <input type="checkbox" checked={makeMain} onChange={e => setMakeMain(e.target.checked)} /> Make this my main CV
            </label>
          )}
        </div>
      )}
      </>)}

      {error && <div className="mt-3 text-sm text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3">{error}</div>}
      {notice && !cvs.length && <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-[13px] font-medium text-emerald-800">{notice}</p>}

      <div className="mt-4 p-4 bg-yb-50 rounded-xl">
        <p className="text-sm text-yb-slate leading-relaxed">
          <Lock className="mr-1 inline h-3.5 w-3.5 -translate-y-px text-brand-600" /> Your CVs are stored securely and never shared with employers. Delete any of them here, or all of them from Settings.
        </p>
      </div>

      <div className="flex gap-3 mt-6">
        <Btn variant="outline" onClick={() => router.push('/dashboard')}>← Back</Btn>
        <Btn onClick={handleSave} loading={uploading}>
          {file || pasteText ? (cvs.length && !makeMain ? 'Add this CV' : 'Save & continue →') : cvs.length ? 'Done' : 'Skip for now →'}
        </Btn>
      </div>
    </div>
  )
}
