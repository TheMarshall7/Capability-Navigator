'use client'
import { motion } from 'framer-motion'
import { ArrowRightCircle, ClipboardPaste, FileCheck2, Lock, ScanSearch, UploadCloud } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageGuide } from '@/components/motion/PageGuide'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-browser'
import { Btn } from '@/components/ui/Btn'
import { Card } from '@/components/ui/Card'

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

      // Delete previous CV from storage (if any) before uploading new one
      if (file) {
        const { data: existingCV } = await supabase
          .from('cv_uploads')
          .select('file_url')
          .eq('user_id', user.id)
          .maybeSingle()

        if (existingCV?.file_url) {
          // Extract path from URL and delete from storage
          const oldPath = existingCV.file_url.split('/cv-uploads/')[1]
          if (oldPath) {
            await supabase.storage.from('cv-uploads').remove([oldPath])
          }
        }
      }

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

      // Upsert cv_uploads record
      const { error: dbError } = await supabase.from('cv_uploads').upsert({
        user_id: user.id,
        file_url: fileUrl,
        file_name: fileName,
        extracted_text: extractedText || `[File uploaded: ${fileName}]`,
      }, { onConflict: 'user_id' })

      if (dbError) throw dbError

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
        title="Upload your CV"
        subtitle="Your CV is the starting point, not the whole story. We use it as evidence alongside your questionnaire answers."
        className="!mb-6"
      />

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

      {error && <div className="mt-3 text-sm text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3">{error}</div>}

      <div className="mt-4 p-4 bg-yb-50 rounded-xl">
        <p className="text-sm text-yb-slate leading-relaxed">
          <Lock className="mr-1 inline h-3.5 w-3.5 -translate-y-px text-brand-600" /> Your CV is stored securely and never shared with employers. Delete it anytime from Settings.
        </p>
      </div>

      <div className="flex gap-3 mt-6">
        <Btn variant="outline" onClick={() => router.push('/dashboard')}>← Back</Btn>
        <Btn onClick={handleSave} loading={uploading}>
          {file || pasteText ? 'Save & continue →' : 'Skip for now →'}
        </Btn>
      </div>
    </div>
  )
}
