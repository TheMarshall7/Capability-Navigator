import { TOOLS } from '@/lib/tools/registry'
import { CATEGORY_META, type ToolCategory } from '@/lib/tools/types'

/** Every feature in Youbility — used by the Tools hub, help centre and search. */
export interface Feature {
  href: string
  title: string
  tagline: string
  icon: string
  category: ToolCategory | 'mastery' | 'core'
  kind: 'tool' | 'workspace' | 'core'
  /** plain-English help used by the help centre */
  help: string
}

export const WORKSPACES: Feature[] = [
  { href: '/assessment/quick', title: 'Quick Assessment (10 minutes)', tagline: 'Every personality test condensed: 16-type personality, Big Five, People Style, Enneagram and interests. All taps, no typing.', icon: 'Zap', category: 'discover', kind: 'workspace', help: 'A condensed version of the full assessment using the same questions and fixed scoring rules. You get your personality results and careers worth a look straight away. Everything you answer is skipped in the full assessment and the daily questions, and keeps sharpening your results.' },
  { href: '/assessment', title: 'Career Discovery Assessment', tagline: 'A 30-40 minute guided assessment: your capabilities, working style and 3-5 careers.', icon: 'Compass', category: 'discover', kind: 'workspace', help: 'Answer questions about what you have done, how you like to work and what you want. You get a capability map backed by your own examples, a working-style profile, and 3 to 5 careers with the reasons, the gaps and a 30/60/90-day plan. It saves as you go.' },
  { href: '/discover', title: 'Career Discovery', tagline: 'Careers you’d never have searched for, matched on what you did.', icon: 'Telescope', category: 'discover', kind: 'workspace', help: 'Lists what you actually did (not job titles) and matches it to real jobs in any industry, checked against official skills lists. Add the best ones to your pathways.' },
  { href: '/brain', title: 'Your AI Memory', tagline: 'See and edit what Youbility knows about you.', icon: 'Brain', category: 'support', kind: 'workspace', help: 'Youbility remembers useful things you tell it, like achievements, goals and limits, so every AI answer is about you. You can add, pin, delete or switch it off here.' },
  { href: '/jobs', title: 'Live Job Matches', tagline: 'Real openings for your pathways, with your fit for each.', icon: 'Search', category: 'jobsearch', kind: 'workspace', help: 'Shows real job adverts for your career pathways. Each one has a fit score showing how many of the skills you already have. Save the ones you like to your Application Tracker.' },
  { href: '/tracker', title: 'Application Tracker', tagline: 'Every application, follow-up and interview in one board.', icon: 'KanbanSquare', category: 'jobsearch', kind: 'workspace', help: 'A board with columns for each stage. Add a job, then move it along as you apply, interview and hear back. Set follow-up dates so nothing slips.' },
  { href: '/interview', title: 'Interview Practice', tagline: 'Practise out loud and get instant feedback.', icon: 'Mic', category: 'jobsearch', kind: 'workspace', help: 'Pick a role and we ask you real interview questions. Type or speak your answer (press the microphone) and get feedback on what was strong and what to add.' },
  { href: '/momentum', title: 'Momentum Dashboard', tagline: 'Streaks, applications and progress over time.', icon: 'LineChart', category: 'jobsearch', kind: 'workspace', help: 'Your progress at a glance: applications sent, interviews, practice streak and readiness. Seeing progress keeps you going during a long search.' },
  { href: '/stories', title: 'STAR Story Bank', tagline: 'Your interview stories, ready for any question.', icon: 'BookOpen', category: 'evidence', kind: 'workspace', help: 'Every achievement saved as a Situation, Task, Action and Result story, tagged by skill. Before an interview, filter by the skill they ask about.' },
  { href: '/portfolio', title: 'Portfolio Builder', tagline: 'A public page with your photo, projects, pictures, links and verified strengths.', icon: 'Layers', category: 'visibility', kind: 'workspace', help: 'Add a profile photo and cover image, your projects with pictures, skills, links and availability, pick a colour and layout, then publish a public page you can put on your CV and LinkedIn.' },
  { href: '/network', title: 'Networking Tracker', tagline: 'People to contact, messages sent, chats booked.', icon: 'Users', category: 'visibility', kind: 'workspace', help: 'Keep track of people in your target field. Write a message with one click, then mark who has replied and who you have met.' },
  { href: '/practice', title: 'Simulations & Drills', tagline: '“Try the job” tasks and 5-minute daily drills.', icon: 'Dumbbell', category: 'mastery', kind: 'workspace', help: 'Try realistic tasks from your target job and get scored feedback. Pass a simulation to earn a verifiable badge. Daily drills build your skills a few minutes at a time.' },
  { href: '/badges', title: 'Capability Badges', tagline: 'Proof of skill you can share and verify.', icon: 'Award', category: 'mastery', kind: 'workspace', help: 'Badges you earned from simulations. Each has a public link employers can check, and you can add it to LinkedIn.' },
  { href: '/sprints', title: '30-Day Skill Sprints', tagline: 'One skill, 15 minutes a day, a project at the end.', icon: 'CalendarCheck', category: 'mastery', kind: 'workspace', help: 'Choose one gap to close. You get a daily 15-minute task for 30 days and a small project at the end. Tick off each day to keep your streak.' },
  { href: '/journal', title: 'Learning Journal', tagline: 'Log what you learn, it feeds your profile.', icon: 'NotebookPen', category: 'mastery', kind: 'workspace', help: 'Write down what you learned each week and how you used it. It becomes evidence for your CV and interviews.' },
  { href: '/runway', title: 'Financial Runway', tagline: 'Can you afford the switch? See it month by month.', icon: 'PiggyBank', category: 'decisions', kind: 'workspace', help: 'Enter savings, monthly costs and expected income. The chart shows how many months you can comfortably make the change, and what a part-time bridge job would add.' },
  { href: '/checkin', title: 'Weekly Check-in', tagline: 'Your coach checks how it’s going and adjusts the plan.', icon: 'HeartPulse', category: 'support', kind: 'workspace', help: 'Once a week, rate your confidence and energy and note wins and blockers. Your coach replies with encouragement and a small plan for the week.' },
  { href: '/mentors', title: 'Mentor Directory', tagline: 'Talk to people who already made your move.', icon: 'UserRound', category: 'support', kind: 'workspace', help: 'Browse people who changed careers and offer short calls. Send a request, or list yourself to help others once you have made the move.' },
  { href: '/cohort', title: 'Peer Cohort', tagline: 'Share tips with people making the same move.', icon: 'Users', category: 'support', kind: 'workspace', help: 'A friendly board for people targeting the same kind of role. Share wins, ask questions and keep each other going.' },
  { href: '/library', title: 'My Library', tagline: 'Everything you’ve saved from the tools.', icon: 'ClipboardList', category: 'core', kind: 'workspace', help: 'All results you saved from the tools, ready to reopen, copy or download.' },
]

export const CORE: Feature[] = [
  { href: '/dashboard', title: 'Dashboard', tagline: 'Your home base.', icon: 'Compass', category: 'core', kind: 'core', help: 'Your next step, progress and shortcuts to everything.' },
  { href: '/profile', title: 'Capability Profile', tagline: 'What you can do, with evidence.', icon: 'Sparkles', category: 'core', kind: 'core', help: 'Your core capabilities, hidden strengths and work style, found from your CV and answers.' },
  { href: '/pathways', title: 'Career Pathways', tagline: 'Roles your abilities already overlap with.', icon: 'Compass', category: 'core', kind: 'core', help: 'Suggested roles with your overlap score, gaps and a full roadmap.' },
  { href: '/cv-builder', title: 'CV Builder', tagline: 'A tailored, downloadable CV.', icon: 'Wand2', category: 'core', kind: 'core', help: 'Rewrites your CV for a chosen pathway and lets you download it as PDF or Word.' },
  { href: '/cv-review', title: 'CV Analyzer', tagline: 'Section-by-section CV feedback.', icon: 'ScanText', category: 'core', kind: 'core', help: 'Reviews your CV the way recruiters and screening software do, with fixes.' },
  { href: '/coach', title: 'Career Coach', tagline: 'Ask anything, any time.', icon: 'Sparkles', category: 'core', kind: 'core', help: 'A chat coach that knows your profile. Ask what to do next or how to handle a situation.' },
]

export const TOOL_FEATURES: Feature[] = TOOLS.map(t => ({
  href: `/tools/${t.slug}`,
  title: t.title,
  tagline: t.tagline,
  icon: t.icon,
  category: t.category,
  kind: 'tool',
  help: t.howTo,
}))

export const ALL_FEATURES: Feature[] = [...CORE, ...WORKSPACES, ...TOOL_FEATURES]

export const HUB_CATEGORIES: { id: Feature['category']; label: string; blurb: string }[] = [
  { id: 'credentials', ...CATEGORY_META.credentials },
  { id: 'jobsearch', ...CATEGORY_META.jobsearch },
  { id: 'mastery', label: 'Practise & master', blurb: 'Simulations, drills, sprints and badges' },
  { id: 'evidence', ...CATEGORY_META.evidence },
  { id: 'visibility', ...CATEGORY_META.visibility },
  { id: 'discover', ...CATEGORY_META.discover },
  { id: 'decisions', ...CATEGORY_META.decisions },
  { id: 'learning', ...CATEGORY_META.learning },
  { id: 'support', ...CATEGORY_META.support },
  { id: 'employed', ...CATEGORY_META.employed },
]
