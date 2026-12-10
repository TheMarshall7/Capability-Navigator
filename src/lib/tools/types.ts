// Shared (client + server) types for the Youbility AI tool engine.

export type ToolCategory =
  | 'credentials'
  | 'discover'
  | 'evidence'
  | 'visibility'
  | 'jobsearch'
  | 'decisions'
  | 'learning'
  | 'support'
  | 'employed'

export type ToolFieldType = 'text' | 'textarea' | 'select' | 'number' | 'chips' | 'ratedList'

export interface ToolField {
  name: string
  label: string
  type: ToolFieldType
  placeholder?: string
  help?: string
  options?: string[]
  /** chips: max number selectable */
  max?: number
  required?: boolean
  /** prefill from the user's top pathway title */
  prefill?: 'topPathway' | 'pathway2' | 'pathway3' | 'role'
}

export type ToolContext = 'profile' | 'pathways' | 'cv' | 'role'

export interface ToolDef {
  slug: string
  title: string
  tagline: string
  category: ToolCategory
  /** lucide icon name, resolved in the UI */
  icon: string
  fields: ToolField[]
  context: ToolContext[]
  /** Task-specific instructions for the AI. */
  instructions: string
  /** Button label */
  cta?: string
  /** Live data hook the server can attach (see /api/tools/[slug]) */
  live?: 'postings' | 'salary'
  /** What to do with a result besides save: e.g. send stories to the story bank */
  saveAs?: 'story' | 'portfolio'
  /** Short plain-English "how to use" line shown above the form */
  howTo: string
  /** Model tier: "pro" for high-stakes output (set in the registry). */
  tier?: 'pro' | 'fast'
  /** Ground the answer in the ESCO skills taxonomy for the target role. */
  skills?: boolean
}

// ── Output schema: every tool returns this shape ─────────────────────────────

export type Section =
  | { type: 'text'; title?: string; body: string }
  | { type: 'list'; title?: string; items: string[]; style?: 'check' | 'bullet' | 'warn' | 'number' }
  | { type: 'cards'; title?: string; cards: { title: string; body: string; tag?: string; meta?: string }[] }
  | { type: 'score'; title?: string; value: number; label?: string; note?: string }
  | { type: 'meter'; title?: string; bars: { label: string; value: number; note?: string }[] }
  | { type: 'compare'; title?: string; columns: string[]; rows: { label: string; values: string[] }[] }
  | { type: 'steps'; title?: string; steps: { title: string; body: string; when?: string }[] }
  | { type: 'copy'; title?: string; text: string }
  | { type: 'beforeAfter'; title?: string; pairs: { before: string; after: string; why?: string }[] }
  | { type: 'chips'; title?: string; items: string[] }
  | { type: 'story'; title?: string; situation: string; task: string; action: string; result: string; capability?: string }

export interface ToolResult {
  title: string
  summary: string
  sections: Section[]
  /** true when produced without the AI (no API key) */
  demo?: boolean
  /** live data sources used, shown as a note */
  sources?: string[]
  /** Which prompt version produced this, so feedback can be tied to it */
  promptVersion?: string
  /** Quality notes from the automatic self-review */
  reviewed?: boolean
}

export const CATEGORY_META: Record<ToolCategory, { label: string; blurb: string }> = {
  credentials: { label: 'No-paper pathways', blurb: 'Qualify without the formal credential' },
  discover: { label: 'Know yourself', blurb: 'What fits you, not just what you can do' },
  evidence: { label: 'Turn experience into evidence', blurb: 'Find and phrase your proof' },
  visibility: { label: 'Get seen', blurb: 'LinkedIn, pitches and postings' },
  jobsearch: { label: 'Job search', blurb: 'Apply smarter, recover faster' },
  decisions: { label: 'Make decisions', blurb: 'Offers, money and stepping stones' },
  learning: { label: 'Learn what matters', blurb: 'Courses and sprints that count' },
  support: { label: 'Support & people', blurb: 'References, family and mentors' },
  employed: { label: 'Already employed', blurb: 'Move up or across where you are' },
}
