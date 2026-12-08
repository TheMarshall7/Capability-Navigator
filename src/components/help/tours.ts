export interface TourStep {
  /** CSS selector of the element to spotlight. Omit for a centred message. */
  target?: string
  title: string
  body: string
}

const HELP_STEP: TourStep = {
  target: '[data-tour="help-button"]',
  title: 'Help is always here',
  body: 'Press this button any time to replay this tour, search for help in plain English, or ask your coach a question.',
}

const PAGE_INTRO: TourStep[] = [
  { target: '[data-tour="page-header"]', title: 'What this page is for', body: 'The blue banner at the top always tells you what the page does.' },
  { target: '[data-tour="page-guide"]', title: 'A quick animated guide', body: 'This box plays through the steps. Tap the dots to go back, or close it with the × once you’re comfortable.' },
]

/** Page-specific extras, matched by route prefix. */
const EXTRAS: { prefix: string; steps: TourStep[] }[] = [
  { prefix: '/assessment/report', steps: [] },
  { prefix: '/assessment', steps: [
    { target: '[data-tour="assessment-start"]', title: 'Start when you’re ready', body: 'It takes 20 to 30 minutes, but it saves after every answer. Stop any time and continue later from your dashboard.' },
  ] },
  { prefix: '/discover', steps: [
    { target: '[data-tour="discover-did"]', title: 'Check what you did', body: 'These are the real things you did, written without job titles. Edit any line, delete what’s wrong, add anything missing.' },
    { target: '[data-tour="discover-run"]', title: 'Press Discover', body: 'We’ll find careers across every industry that use what you did, including ones you’d never think of.' },
  ] },
  { prefix: '/pathways', steps: [
    { target: '[data-tour="match-status"]', title: 'Explained, always up to date', body: 'Every score is worked out from your own evidence and re-checked when your information changes.' },
    { target: '[data-tour="why-match"]', title: 'See why', body: 'Open this to see how the score was worked out, your evidence, how far the move is, and how job-ready you are.' },
  ] },
  { prefix: '/profile', steps: [
    { target: '[data-tour="evidence-summary"]', title: 'How proven are your skills?', body: 'Claimed, shown, proven or endorsed. Add stories, practise, or ask a colleague to confirm a skill to move it up.' },
  ] },
  { prefix: '/brain', steps: [
    { target: '[data-tour="brain-status"]', title: 'Your AI memory', body: 'This shows how much Youbility remembers about you. Switch it off any time and answers will only use your profile.' },
    { target: '[data-tour="brain-add"]', title: 'Teach it something', body: 'Type an achievement, goal or limit, like “I can only work school hours”. Every AI answer will take it into account.' },
  ] },
  { prefix: '/tools/', steps: [
    { target: '[data-tour="tool-form"]', title: 'Answer a few questions', body: 'Fill in the boxes. Anything with a * is needed. We’ve already filled in what we know from your profile.' },
    { target: '[data-tour="tool-run"]', title: 'Press the blue button', body: 'Your personalised result appears below in about 20 seconds. You can save it, copy it or download it as a PDF.' },
  ] },
  { prefix: '/tools', steps: [{ target: '[data-tour="tools-search"]', title: 'Find the right tool', body: 'Type what you need in plain words, like “interview” or “salary”, or tap a category.' }] },
  { prefix: '/jobs', steps: [{ target: '[data-tour="jobs-search"]', title: 'Search real jobs', body: 'Tap one of your pathways or type a job title, add a town, and press Search. The best matches for you appear first.' }] },
  { prefix: '/tracker', steps: [{ target: '[data-tour="tracker-board"]', title: 'Your application board', body: 'Each column is a stage. Drag a card to the next column, or press the small arrow on the card.' }] },
  { prefix: '/practice', steps: [{ target: '[data-tour="practice-start"]', title: 'Start a simulation', body: 'Check the role and press Start. You’ll get a realistic task and scored feedback when you submit.' }] },
  { prefix: '/interview', steps: [{ target: '[data-tour="interview-start"]', title: 'Start practising', body: 'Check the role and press Start. Then speak your answer using the microphone, or type it.' }] },
  { prefix: '/sprints', steps: [{ target: '[data-tour="sprint-start"]', title: 'Pick one skill', body: 'Tap one of your gaps. You’ll get a 15-minute task for each of the next 30 days.' }] },
  { prefix: '/portfolio', steps: [{ target: '[data-tour="portfolio-editor"]', title: 'Fill in your page', body: 'Type on the left, the preview on the right updates as you go. Press Publish when you’re happy.' }] },
  { prefix: '/journal', steps: [{ target: '[data-tour="journal-form"]', title: 'Write one line', body: 'What did you learn this week? Even one sentence counts.' }] },
  { prefix: '/checkin', steps: [{ target: '[data-tour="checkin-form"]', title: 'Tap a face, write a line', body: 'Choose how confident and energetic you feel, add a win, then press “Send to my coach”.' }] },
  { prefix: '/cohort', steps: [{ target: '[data-tour="cohort-post"]', title: 'Say hello', body: 'Tap a prompt to get started, write a line, and press Post.' }] },
  { prefix: '/runway', steps: [{ target: '[data-tour="runway-sliders"]', title: 'Move the sliders', body: 'Drag each slider to roughly match your situation. The chart and verdict update instantly.' }] },
  { prefix: '/settings', steps: [{ target: '[data-tour="preferences"]', title: 'Make it comfortable', body: 'Turn on larger text, manage reminders, or replay the guided tours from here.' }] },
]

const DASHBOARD: TourStep[] = [
  { title: 'Welcome to Youbility 👋', body: 'Let’s take 30 seconds to show you around. You can skip at any time, and replay this tour from the Help button.' },
  { target: '[data-tour="next-step"]', title: 'Your next step', body: 'This button always shows the single most useful thing to do next. If you’re unsure, just press it.' },
  { target: '[data-tour="journey"]', title: 'Your journey', body: 'These are the main steps. Ticked ones are done; the highlighted one is up next.' },
  { target: '[data-tour="this-week"]', title: 'Your coach’s plan', body: 'Do a weekly check-in and your coach gives you three small actions. Suggestions update as you go.' },
  { target: '[data-tour="toolkit"]', title: 'Your toolkit', body: 'Everything you can use, from your CV and pathways to interview practice and job matches.' },
  { target: 'nav a[href="/tools"]', title: 'All tools in one place', body: 'The Toolkit holds 40+ tools: proving skills without credentials, LinkedIn, salary, offers and more.' },
  { target: '[data-tour="nudges"]', title: 'Reminders', body: 'The bell shows gentle reminders, follow-ups due, today’s sprint task and more.' },
  HELP_STEP,
]

export function tourFor(pathname: string): { id: string; steps: TourStep[] } | null {
  if (pathname === '/dashboard') return { id: 'dashboard', steps: DASHBOARD }
  const extra = EXTRAS.find(e => pathname.startsWith(e.prefix))
  const id = extra?.prefix === '/tools/' ? 'tool-page' : pathname
  return { id, steps: [...PAGE_INTRO, ...(extra?.steps || []), HELP_STEP] }
}
