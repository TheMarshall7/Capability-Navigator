'use client'
import { Download } from 'lucide-react'
import { Btn } from '@/components/ui/Btn'
import { printDocument, safeFilename } from '@/lib/export/print'
import { profileToHtml, type ProfileExportData } from '@/lib/export/profile-html'

export default function ProfileExportButton({ data, variant = 'outline' }: { data: ProfileExportData; variant?: 'outline' | 'primary' }) {
  return (
    <Btn
      size="sm"
      variant={variant}
      onClick={() => printDocument(profileToHtml(data), safeFilename(`${data.name} Youbility Profile`))}
    >
      <Download className="h-4 w-4" /> Download PDF
    </Btn>
  )
}
