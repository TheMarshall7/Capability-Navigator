import {
  Award, BadgeCheck, BatteryCharging, BookOpen, Brain, Briefcase, Building2, CalendarCheck, CalendarRange, ClipboardList, Compass,
  Dumbbell, Flame, Footprints, Gamepad2, GitCompare, GraduationCap, Handshake, HeartPulse, Home, KanbanSquare, Layers,
  LineChart, Linkedin, Mic, NotebookPen, Pickaxe, PiggyBank, PoundSterling, RotateCcw, Scale, ScanText, Search, Send,
  Sparkles, Target, Telescope, TrendingUp, Trophy, UserRound, Users, Wand2, Zap, type LucideIcon,
} from 'lucide-react'

export const ICONS: Record<string, LucideIcon> = {
  Award, BadgeCheck, BatteryCharging, BookOpen, Brain, Briefcase, Building2, CalendarCheck, CalendarRange, ClipboardList, Compass,
  Dumbbell, Flame, Footprints, Gamepad2, GitCompare, GraduationCap, Handshake, HeartPulse, Home, KanbanSquare, Layers,
  LineChart, Linkedin, Mic, NotebookPen, Pickaxe, PiggyBank, PoundSterling, RotateCcw, Scale, ScanText, Search, Send,
  Sparkles, Target, Telescope, TrendingUp, Trophy, UserRound, Users, Wand2, Zap,
}

export function ToolIcon({ name, className }: { name: string; className?: string }) {
  const I = ICONS[name] ?? Sparkles
  return <I className={className} />
}
