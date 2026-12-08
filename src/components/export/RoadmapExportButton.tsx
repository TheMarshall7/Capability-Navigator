'use client'
import { Download } from 'lucide-react'
import { Btn } from '@/components/ui/Btn'
import { printDocument, safeFilename } from '@/lib/export/print'
import { roadmapToHtml } from '@/lib/export/profile-html'
import type { Roadmap } from '@/types'

export default function RoadmapExportButton({
  title, overlap, time, difficulty, roadmap,
}: { title: string; overlap: number; time?: string; difficulty?: string; roadmap: Roadmap }) {
  const onClick = () =>
    printDocument(
      roadmapToHtml({
        title, overlap, time, difficulty,
        existingStrengths: roadmap.existingStrengths ?? [],
        skillGaps: roadmap.skillGaps ?? [],
        firstThreeActions: roadmap.firstThreeActions ?? [],
        suggestedLearning: roadmap.suggestedLearning ?? [],
        portfolioEvidence: roadmap.portfolioEvidence ?? [],
        threeMonthPlan: roadmap.threeMonthPlan ?? [],
        sixMonthPlan: roadmap.sixMonthPlan ?? [],
        twelveMonthPlan: roadmap.twelveMonthPlan ?? [],
        entryRoutes: roadmap.entryRoutes ?? [],
        jobSearchTerms: roadmap.jobSearchTerms ?? [],
      }),
      safeFilename(`Youbility Roadmap ${title}`),
    )
  return <Btn size="sm" onClick={onClick}><Download className="h-4 w-4" /> Download PDF</Btn>
}
