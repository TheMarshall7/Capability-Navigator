// Record shapes stored via useItems(kind)
import type { ToolResult } from '@/lib/tools/types'

export interface SavedResult { tool: string; title: string; result: ToolResult }
export interface Story { title: string; situation: string; task: string; action: string; result: string; capability?: string; tags?: string[] }

export type AppStage = 'saved' | 'applied' | 'interviewing' | 'offer' | 'rejected'
export interface Application {
  title: string
  company: string
  url?: string
  location?: string
  stage: AppStage
  notes?: string
  contact?: string
  followUp?: string // ISO date
  salary?: string
  appliedAt?: string
  fit?: number
}

export interface Contact { name: string; role: string; company?: string; how?: string; status: 'to-contact' | 'messaged' | 'replied' | 'met'; notes?: string; nextStep?: string; date?: string }
export interface JournalEntry { learned: string; applied?: string; capability?: string; minutes?: number; week: string }
export interface CheckIn { confidence: number; energy: number; wins: string; blockers: string; plan?: string; coach?: { message: string; actions: string[]; tone: string } }
export interface Sprint { skill: string; pathway?: string; days: { day: number; task: string; minutes: number; done: boolean }[]; project: string; startedAt: string }
export interface PracticeRecord { capability: string; kind: 'drill' | 'simulation' | 'interview'; score: number; date: string; title?: string }
export interface Nudge { message: string; href?: string; read: boolean; date: string }
