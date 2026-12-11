// Youbility Career Discovery Assessment (YCDA): question bank + scoring metadata.
// A career discovery and capability assessment, NOT a validated psychometric test.
// Questions ask about behaviour and real examples; every scale allows "not sure /
// not experienced", which is recorded as unknown, never as a weakness.

import { BIG5_ITEMS, BIG5_SCALE, ENNEAGRAM_SCALE, ENNEAGRAM_SCREENS } from './personality'
import { TYPE_SCREENS_CORE, TYPE_SCREENS_EXTRA } from './type-items'
import { DISC_CHOICES, DISC_SCREENS, type DiscGroup } from './disc'

export type Dim = 'an' | 'cr' | 'so' | 'ex' | 'le' | 'ad'
export type Interest = 'help' | 'build' | 'analyse' | 'create' | 'organise' | 'lead'
export type StyleAxis = 'team' | 'flexible' | 'abstract' | 'change'

export const DIMENSIONS: Record<Dim, { label: string; measures: string }> = {
  an: { label: 'Analytical thinking', measures: 'Reasoning, interpreting information, solving problems' },
  cr: { label: 'Creative thinking', measures: 'Generating ideas, designing, innovating' },
  so: { label: 'Social intelligence', measures: 'Communication, collaboration, understanding people' },
  ex: { label: 'Execution', measures: 'Planning, organisation, completing tasks' },
  le: { label: 'Leadership', measures: 'Influence, decision-making, developing others' },
  ad: { label: 'Adaptability', measures: 'Learning, responding to change, handling uncertainty' },
}

export const INTERESTS: Record<Interest, string> = {
  help: 'Helping people', build: 'Building and fixing', analyse: 'Analysing information',
  create: 'Creating and designing', organise: 'Organising and coordinating', lead: 'Leading and persuading',
}

/**
 * Holland (RIASEC) interest types. Our six interests are the six Holland types,
 * so careers and people can be given a standard three-letter code.
 */
export type HollandLetter = 'R' | 'I' | 'A' | 'S' | 'E' | 'C'
export const HOLLAND: Record<Interest, { letter: HollandLetter; name: string; plain: string }> = {
  build: { letter: 'R', name: 'Realistic', plain: 'hands-on work with tools, machines, materials or the outdoors' },
  analyse: { letter: 'I', name: 'Investigative', plain: 'working out how things work, research and problem solving' },
  create: { letter: 'A', name: 'Artistic', plain: 'creating, designing and expressing ideas' },
  help: { letter: 'S', name: 'Social', plain: 'helping, teaching, caring for and supporting people' },
  lead: { letter: 'E', name: 'Enterprising', plain: 'leading, persuading, selling and starting things' },
  organise: { letter: 'C', name: 'Conventional', plain: 'organising information, systems, records and processes' },
}
export const HOLLAND_ORDER: Interest[] = ['build', 'analyse', 'create', 'help', 'lead', 'organise']

/** Three-letter Interest Code from interests listed or scored in order of strength. */
export function hollandCode(interests: Interest[]): string {
  return interests.slice(0, 3).map(i => HOLLAND[i].letter).join('')
}

/** Activities for the interest check: two per type, rated like / not sure / dislike. */
export const LIKES_ITEMS: { id: string; label: string; interest: Interest }[] = [
  { id: 'r1', label: 'Repair or put together equipment, furniture or machines', interest: 'build' },
  { id: 'i1', label: 'Investigate why something keeps going wrong', interest: 'analyse' },
  { id: 'a1', label: 'Design a poster, website, room or product', interest: 'create' },
  { id: 's1', label: 'Help someone through a difficult time', interest: 'help' },
  { id: 'e1', label: 'Pitch an idea to get people to back it', interest: 'lead' },
  { id: 'c1', label: 'Keep accurate records, spreadsheets or files in order', interest: 'organise' },
  { id: 'r2', label: 'Work outdoors or on your feet with your hands', interest: 'build' },
  { id: 'i2', label: 'Read up on a subject until you really understand it', interest: 'analyse' },
  { id: 'a2', label: 'Write, perform, photograph or make something original', interest: 'create' },
  { id: 's2', label: 'Teach or coach someone a new skill', interest: 'help' },
  { id: 'e2', label: 'Run a project, team or small business and make the calls', interest: 'lead' },
  { id: 'c2', label: 'Follow a clear procedure and check the details are right', interest: 'organise' },
]
export const LIKES_SCALE: { id: string; label: string; value: number }[] = [
  { id: 'dislike', label: 'Dislike', value: 0 },
  { id: 'unsure', label: 'Not sure', value: 50 },
  { id: 'like', label: 'Like', value: 100 },
]

const firstChip = (v: unknown) => (Array.isArray(v) && typeof v[0] === 'string' ? v[0] : '')
const knowsType = (a: Answers) => !!firstChip(a.a_mbti)
const knowsEnneagram = (a: Answers) => !!firstChip(a.a_enneagram)
const knowsDisc = (a: Answers) => !!firstChip(a.a_disc)

const MBTI_TYPES = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP']

/** Style axes run from -1 to +1. Labels are [negative end, positive end]. */
export const STYLE_AXES: Record<StyleAxis, [string, string]> = {
  team: ['Independent', 'Collaborative'],
  flexible: ['Structured', 'Flexible'],
  abstract: ['Practical', 'Conceptual'],
  change: ['Steady', 'Fast-changing'],
}

export interface Effect {
  dims?: Partial<Record<Dim, number>>       // 0-100 self-reported value for that dimension
  interests?: Partial<Record<Interest, number>>
  style?: Partial<Record<StyleAxis, number>> // -1..1
  tags?: string[]
}
export interface Option { id: string; label: string; effect?: Effect }

export type QType = 'single' | 'multi' | 'rank' | 'scale' | 'frequency' | 'text' | 'example' | 'list' | 'cv' | 'chips' | 'likes' | 'grid' | 'pairs' | 'mostleast'

export interface Question {
  id: string
  section: SectionId
  type: QType
  prompt: string
  help?: string
  options?: Option[]
  max?: number
  optional?: boolean
  /** scale/frequency: which dimension/interest/style the answer feeds */
  feeds?: Effect
  /** scale endpoints */
  ends?: [string, string]
  placeholder?: string
  /** grid: statements rated on `scale` (answers stored as '1'..'5' per item id) */
  /** grid: label is the statement. pairs: label is option A, b is option B */
  items?: { id: string; label: string; b?: string }[]
  scale?: string[]
  /** mostleast: word groups; answers stored as { g1m: 'D', g1l: 'S', ... } */
  groups?: DiscGroup[]
  /** hide this screen when it returns true (e.g. they already entered their type) */
  skipIf?: (a: Answers) => boolean
  /** example: the parts of the story. With `choices` they are tapped, not typed (multi = how many can be picked). A short optional note is always offered. */
  detail?: { name: string; label: string; choices?: string[]; multi?: number }[]
}

export type SectionId = 'background' | 'style' | 'personality' | 'strengths' | 'interests' | 'preferences'

export const SECTIONS: { id: SectionId; title: string; blurb: string; minutes: string; output: string }[] = [
  { id: 'background', title: 'Your background', blurb: 'What you have done so far: jobs, responsibilities, learning and life experience.', minutes: '4-6 min', output: 'Experience analysis and transferable skills map' },
  { id: 'style', title: 'How you like to work', blurb: 'How you prefer to think, decide, collaborate and handle change.', minutes: '3-4 min', output: 'Working-style profile' },
  { id: 'personality', title: 'Your personality', blurb: 'Short statements about how you generally are. There are no right answers, and no type is better than another.', minutes: '14-19 min', output: '16-type personality, Big Five profile, People Style and Enneagram type' },
  { id: 'strengths', title: 'What you can do', blurb: 'Real examples and how often you have done things. This is the heart of your profile.', minutes: '8-10 min', output: 'Evidence-based capability profile' },
  { id: 'interests', title: 'What drives you', blurb: 'The work that energises you, what you value and what you want more or less of.', minutes: '4-5 min', output: 'Motivation profile and Interest Code' },
  { id: 'preferences', title: 'Your practical needs', blurb: 'Pay, location, time and retraining, so every suggestion is realistic.', minutes: '2-3 min', output: 'Career boundaries' },
]

const FREQ_NOTE = 'Choose “Not experienced” if it doesn’t apply. That is recorded as unknown, not as a weakness.'

export const QUESTIONS: Question[] = [
  // ── Background & experience (10) ─────────────────────────────────────────
  { id: 'd_cv', section: 'background', type: 'cv', prompt: 'Your CV', help: 'We read your CV so we don’t ask you things it already tells us. You can skip this if you don’t have one.', optional: true },
  { id: 'd_titles', section: 'background', type: 'text', prompt: 'Which job titles have you held?', help: 'List them in any order, including part-time and short roles.', placeholder: 'e.g. Sales Associate, Shift Supervisor, Store Manager' },
  { id: 'd_resp', section: 'background', type: 'list', prompt: 'What did you actually do in those jobs?', help: 'Plain actions, not titles. We’ve drafted these from your CV if we have it, so edit freely.', placeholder: 'e.g. Trained new starters on the till and stock system' },
  { id: 'd_years', section: 'background', type: 'single', prompt: 'How many years have you been working in total?', options: [
    { id: 'lt2', label: 'Less than 2' }, { id: '2to5', label: '2 to 5' }, { id: '6to10', label: '6 to 10' }, { id: '11to20', label: '11 to 20' }, { id: '20p', label: 'More than 20' }] },
  { id: 'd_edu', section: 'background', type: 'single', prompt: 'What is your highest level of education?', options: [
    { id: 'school', label: 'School-level qualifications' }, { id: 'vocational', label: 'Vocational or trade qualification' }, { id: 'diploma', label: 'College diploma or foundation degree' },
    { id: 'degree', label: 'Bachelor’s degree' }, { id: 'postgrad', label: 'Master’s or higher' }, { id: 'none', label: 'None of these' }] },
  { id: 'd_quals', section: 'background', type: 'text', prompt: 'Any certificates, licences or training worth mentioning?', optional: true, placeholder: 'e.g. First aid, forklift licence, Google Analytics certificate' },
  { id: 'd_tools', section: 'background', type: 'text', prompt: 'Which software, tools or equipment can you use confidently?', optional: true, placeholder: 'e.g. Excel, Shopify, Canva, POS systems, power tools' },
  { id: 'd_people', section: 'background', type: 'single', prompt: 'What is the largest number of people you have managed or coordinated at one time?', help: 'Formally or informally, at work, in volunteering or elsewhere.', options: [
    { id: 'none', label: 'None yet', effect: { dims: { le: 25 } } }, { id: '1to5', label: '1 to 5', effect: { dims: { le: 55 } } },
    { id: '6to20', label: '6 to 20', effect: { dims: { le: 75 } } }, { id: '21p', label: 'More than 20', effect: { dims: { le: 90 } } }] },
  { id: 'd_outside', section: 'background', type: 'chips', max: 4, optional: true, prompt: 'Outside paid work, where have you taken real responsibility?', help: 'Pick any that apply. Skip if none.', options: [
    { id: 'volunteer', label: 'Volunteering', effect: { dims: { so: 65 }, interests: { help: 70 } } },
    { id: 'caring', label: 'Caring for family or friends', effect: { dims: { so: 70, ad: 65 }, interests: { help: 75 } } },
    { id: 'club', label: 'Running a club, group or team', effect: { dims: { le: 75, ex: 65 }, interests: { lead: 65, organise: 60 } } },
    { id: 'business', label: 'A side business or selling things', effect: { dims: { le: 65, ad: 70 }, interests: { lead: 75 } } },
    { id: 'creative', label: 'Creative projects', effect: { dims: { cr: 75 }, interests: { create: 75 } } },
    { id: 'making', label: 'Building, fixing or making things', effect: { dims: { an: 60, ex: 60 }, interests: { build: 75 } } },
    { id: 'coaching', label: 'Coaching or teaching', effect: { dims: { so: 75, le: 60 }, interests: { help: 70 } } },
    { id: 'events', label: 'Organising events or trips', effect: { dims: { ex: 75 }, interests: { organise: 70 } } },
    { id: 'online', label: 'Running social media, a blog or a channel', effect: { dims: { cr: 65 }, interests: { create: 65 } } }] },
  { id: 'd_proud', section: 'background', type: 'example', prompt: 'Which achievement are you most proud of?', help: 'Tap what fits best. Add a number in the note if you can (people, money, time, size): it makes your profile stronger.',
    detail: [
      { name: 'kind', label: 'What kind of achievement was it?', choices: ['Hit or beat a big target', 'Fixed a problem others couldn’t', 'Led or grew a team', 'Built or created something new', 'Saved time, money or waste', 'Helped someone through something hard', 'Learned something difficult quickly', 'Won over a tough customer or client', 'Kept things running in a crisis', 'Cared for or raised a family'] },
      { name: 'scale', label: 'Who did it make a difference for?', choices: ['Me or one person', 'My team', 'The whole organisation', 'Customers or the public'] },
      { name: 'result', label: 'What changed because of it?', choices: ['Saved money', 'Made money or won sales', 'Saved time', 'Better quality or fewer mistakes', 'Happier people or customers', 'I got recognised or promoted', 'Something new now exists'], multi: 2 }] },

  // ── Working style (10) ─────────────────────────────────────────────────
  { id: 'a_project', section: 'style', type: 'single', prompt: 'When you’re given a complicated project, which approach sounds most like you?', options: [
    { id: 'plan', label: 'I break it into a structured plan.', effect: { dims: { ex: 85, an: 65 }, style: { flexible: -0.8 } } },
    { id: 'explore', label: 'I explore different possibilities before deciding.', effect: { dims: { cr: 80, an: 70 }, style: { abstract: 0.6 } } },
    { id: 'discuss', label: 'I discuss it with other people and develop ideas together.', effect: { dims: { so: 85, le: 60 }, style: { team: 0.8 } } },
    { id: 'experiment', label: 'I start experimenting and figure it out as I go.', effect: { dims: { ad: 85, cr: 65 }, style: { flexible: 0.8, abstract: -0.5 } } }] },
  { id: 'a_alone', section: 'style', type: 'scale', prompt: 'On a typical working day, how much do you want to work with other people?', ends: ['Mostly on my own', 'Mostly with others'], feeds: { style: { team: 1 } } },
  { id: 'a_structure', section: 'style', type: 'single', prompt: 'Which working pattern suits you best?', options: [
    { id: 'routine', label: 'A clear routine where I know what to expect', effect: { style: { flexible: -1, change: -0.8 } } },
    { id: 'some', label: 'Some structure with room to adapt', effect: { style: { flexible: -0.2 } } },
    { id: 'flex', label: 'Mostly flexible: I set my own priorities', effect: { style: { flexible: 0.7 }, dims: { ad: 65 } } },
    { id: 'variety', label: 'Constant variety: every day different', effect: { style: { flexible: 1, change: 1 }, dims: { ad: 75 } } }] },
  { id: 'a_decide', section: 'style', type: 'single', prompt: 'When you have an important decision to make, you usually…', options: [
    { id: 'data', label: 'Gather facts and weigh them up carefully', effect: { dims: { an: 85 } } },
    { id: 'gut', label: 'Trust my instinct and experience', effect: { dims: { ad: 65, le: 60 } } },
    { id: 'others', label: 'Talk it through with people I trust', effect: { dims: { so: 75 } } },
    { id: 'mix', label: 'A bit of all three, depending on the decision', effect: { dims: { an: 65, so: 60, ad: 65 } } }] },
  { id: 'a_practical', section: 'style', type: 'scale', prompt: 'Do you prefer practical, hands-on tasks or working with ideas and concepts?', ends: ['Hands-on', 'Ideas and concepts'], feeds: { style: { abstract: 1 } } },
  { id: 'a_role', section: 'style', type: 'multi', max: 2, prompt: 'In a group, which roles do you naturally take? Pick up to two.', options: [
    { id: 'lead', label: 'Leading: setting direction', effect: { dims: { le: 80 }, interests: { lead: 75 } } },
    { id: 'support', label: 'Supporting: making sure people are OK', effect: { dims: { so: 80 }, interests: { help: 75 } } },
    { id: 'create', label: 'Creating: coming up with ideas', effect: { dims: { cr: 80 }, interests: { create: 75 } } },
    { id: 'organise', label: 'Organising: keeping things on track', effect: { dims: { ex: 80 }, interests: { organise: 75 } } },
    { id: 'advise', label: 'Advising: the person others ask', effect: { dims: { an: 70, so: 65 }, interests: { analyse: 60 } } }] },
  { id: 'a_change', section: 'style', type: 'scale', prompt: 'When plans change suddenly at work, how do you usually feel?', ends: ['Unsettled', 'Energised'], feeds: { dims: { ad: 1 }, style: { change: 1 } } },
  { id: 'a_pace', section: 'style', type: 'single', prompt: 'What pace do you do your best work at?', options: [
    { id: 'fast', label: 'Fast, with deadlines and pressure', effect: { style: { change: 0.7 }, dims: { ad: 65 } } },
    { id: 'steady', label: 'Steady and consistent', effect: { style: { change: -0.7 }, dims: { ex: 65 } } },
    { id: 'bursts', label: 'Bursts of intense focus, then slower periods', effect: { style: { flexible: 0.5 }, dims: { cr: 60 } } }] },
  { id: 'a_explain', section: 'style', type: 'single', prompt: 'How do you prefer to get an idea across?', options: [
    { id: 'write', label: 'Writing it down clearly', effect: { dims: { an: 60, ex: 60 } } },
    { id: 'talk', label: 'Talking it through', effect: { dims: { so: 75 } } },
    { id: 'show', label: 'Showing or demonstrating it', effect: { dims: { cr: 60 }, style: { abstract: -0.5 } } },
    { id: 'visual', label: 'Drawing or sketching it', effect: { dims: { cr: 75 }, interests: { create: 60 } } }] },
  { id: 'a_own', section: 'style', type: 'scale', prompt: 'How much do you like owning a piece of work from start to finish?', ends: ['Prefer clear instructions', 'Love full ownership'], feeds: { dims: { le: 1, ex: 0.6 }, style: { team: -0.5 } } },
  // ── Personality: Big Five (Mini-IPIP, public domain) + original Enneagram statements ──
  { id: 'a_mbti', section: 'personality', type: 'chips', max: 1, optional: true, prompt: 'Do you already know your 16-type personality?',
    help: 'If you know it from a personality test you’ve done before, pick it and we’ll skip our test. If not, skip this and take our short test next: it tells you yours.',
    options: MBTI_TYPES.map(t => ({ id: t, label: t })) },
  ...TYPE_SCREENS_CORE.map((items, i): Question => ({
    id: `p_type${i + 1}`, section: 'personality', type: 'pairs', skipIf: knowsType, items: items.map(t => ({ id: t.id, label: t.a, b: t.b })),
    prompt: i === 0 ? 'Which sounds more like you? Pick one from each pair.' : `Which sounds more like you? (${i + 1} of ${TYPE_SCREENS_CORE.length})`,
    help: i === 0 ? 'Go with your first instinct about how you usually are, not how you’d like to be. Neither answer is better. This gives your 16-type personality.' : 'If both fit, pick the one that’s true more often.',
  })),
  ...TYPE_SCREENS_EXTRA.map((items, i): Question => ({
    id: `p_type${TYPE_SCREENS_CORE.length + i + 1}`, section: 'personality', type: 'pairs', optional: true, skipIf: knowsType, items: items.map(t => ({ id: t.id, label: t.a, b: t.b })),
    prompt: i === 0 ? 'Optional: 33 more pairs for a more precise 16-type personality' : `More pairs (${i + 1} of ${TYPE_SCREENS_EXTRA.length}), optional`,
    help: i === 0 ? 'Worth doing if any of your letters might be close to 50/50. Skip if you’re short on time.' : 'Same as before: pick the one that’s true more often.',
  })),
  { id: 'p_b5a', section: 'personality', type: 'grid', prompt: 'How accurately does each statement describe you?', help: 'Describe yourself as you generally are now, not as you wish to be. Go with your first reaction.', items: BIG5_ITEMS.slice(0, 10), scale: BIG5_SCALE },
  { id: 'p_b5b', section: 'personality', type: 'grid', prompt: 'And these ones?', help: 'Describe yourself as you generally are now, compared with other people you know of your age.', items: BIG5_ITEMS.slice(10), scale: BIG5_SCALE },
  { id: 'a_disc', section: 'personality', type: 'chips', max: 1, optional: true, prompt: 'Do you already know your People Style?',
    help: 'If you’ve done a work-style profile with D, I, S and C styles before, pick your main style (and second, if you had one) and we’ll skip our check. If not, skip this and take it next: it tells you yours.',
    options: DISC_CHOICES },
  ...DISC_SCREENS.map((groups, i): Question => ({
    id: `p_disc${i + 1}`, section: 'personality', type: 'mostleast', skipIf: knowsDisc, groups,
    prompt: i === 0 ? 'In each group, pick the word MOST like you and the word LEAST like you at work.' : `Most and least like you (${i + 1} of ${DISC_SCREENS.length})`,
    help: i === 0 ? 'Think about how you usually behave with other people at work. All the words are positive, so go with your first reaction. This gives your People Style.' : 'If two words both fit, pick the one that’s true more often.',
  })),
  { id: 'a_enneagram', section: 'personality', type: 'chips', max: 1, optional: true, prompt: 'Do you already know your Enneagram type?',
    help: 'Pick it and we’ll skip our Enneagram check. If not, skip this and take the check next.',
    options: Array.from({ length: 9 }, (_, i) => ({ id: String(i + 1), label: `Type ${i + 1}` })) },

  ...ENNEAGRAM_SCREENS.map((items, i): Question => ({
    id: `p_enn${i + 1}`, section: 'personality', type: 'grid', optional: true, skipIf: knowsEnneagram, items, scale: ENNEAGRAM_SCALE,
    prompt: i === 0 ? 'Optional: a short Enneagram check. How much is each statement like you?' : `Enneagram check, part ${i + 1} of 3`,
    help: i === 0 ? 'This gives your Enneagram type and wing. It is for reflection and coaching, and never changes which careers we suggest. Skip it if you prefer.' : 'Think about what you are like most of the time, especially under a bit of pressure.',
  })),

  // ── Strengths & capabilities (12): examples + behaviour frequency ─────
  { id: 'b_problem', section: 'strengths', type: 'example', prompt: 'Tell us about a time you solved a difficult problem at work (or anywhere).', help: 'A short, honest answer is better than a polished one.', feeds: { dims: { an: 1, ad: 1 } },
    detail: [
      { name: 'problem', label: 'What was the problem?', choices: ['Something kept breaking or going wrong', 'A process was too slow or confusing', 'A customer or client was unhappy', 'We were short of people, time or money', 'The numbers didn’t add up', 'A deadline was at risk', 'People disagreed on what to do'] },
      { name: 'action', label: 'What did you personally do?', choices: ['Dug into the cause', 'Tried a new approach', 'Got the right people together', 'Made a plan and stuck to it', 'Learned a new tool or skill', 'Took charge and made the call', 'Talked it through calmly'], multi: 3 },
      { name: 'skills', label: 'Which skills did you use?', choices: ['Analysis', 'Creativity', 'Communication', 'Organisation', 'Leadership', 'Technical know-how', 'Patience', 'Negotiation'], multi: 3 },
      { name: 'result', label: 'What was the result?', choices: ['Solved for good', 'Saved time or money', 'Happier customer or team', 'Hit the deadline', 'It became the new way of doing it', 'I learned what not to do next time'] }] },
  { id: 'b_coordinate', section: 'strengths', type: 'example', optional: true, prompt: 'Have you ever been responsible for getting other people to achieve a shared goal?', help: 'At work, in a club, family event, volunteering: anything counts. Skip if not.', feeds: { dims: { le: 1, so: 1, ex: 1 } },
    detail: [
      { name: 'goal', label: 'What was the goal?', choices: ['A work project', 'An event', 'A sports team or club', 'Volunteering or fundraising', 'A family or community occasion', 'Covering shifts or a rota'] },
      { name: 'people', label: 'How many people?', choices: ['2 to 5', '6 to 20', 'More than 20'] },
      { name: 'action', label: 'What did you do to get everyone there?', choices: ['Shared out the tasks', 'Kept everyone motivated', 'Made the plan and timeline', 'Sorted out disagreements', 'Checked in and followed up', 'Stepped in where help was needed'], multi: 3 },
      { name: 'result', label: 'What happened?', choices: ['We hit the goal', 'We beat the goal', 'Most of it went to plan', 'It fell short but we learned a lot'] }] },
  { id: 'b_improve', section: 'strengths', type: 'example', optional: true, prompt: 'Describe something you created, or a way of doing things you improved.', feeds: { dims: { cr: 1, ex: 1 } },
    detail: [
      { name: 'what', label: 'What did you create or improve?', choices: ['A process or way of working', 'A document, template or checklist', 'A product or design', 'A website, app or spreadsheet', 'Training or onboarding for others', 'An event or experience', 'A space, display or layout'] },
      { name: 'action', label: 'How did you go about it?', choices: ['Spotted the problem myself', 'Asked people what they needed', 'Tested and improved it', 'Learned a new skill to do it', 'Got others to adopt it'], multi: 3 },
      { name: 'result', label: 'What difference did it make?', choices: ['Saved time', 'Saved money', 'Fewer mistakes', 'People liked it more', 'Others still use it', 'It won praise or an award'], multi: 2 }] },
  { id: 'b_people', section: 'strengths', type: 'example', optional: true, prompt: 'Tell us about a time you dealt with a difficult person or a disagreement.', feeds: { dims: { so: 1, le: 0.5 } },
    detail: [
      { name: 'situation', label: 'What was the situation?', choices: ['An upset customer', 'A colleague who disagreed with me', 'A difficult manager', 'Two people in conflict', 'Someone not pulling their weight', 'A tense negotiation'] },
      { name: 'action', label: 'What did you do?', choices: ['Listened first', 'Stayed calm', 'Found common ground', 'Set clear boundaries', 'Brought in someone else', 'Followed up afterwards'], multi: 3 },
      { name: 'result', label: 'How did it end?', choices: ['We sorted it out', 'The relationship got better', 'We agreed a compromise', 'It got worse before it got better', 'I learned how to handle it next time'] }] },
  { id: 'b_f_data', section: 'strengths', type: 'frequency', prompt: 'Used numbers or information to work out what to do', help: FREQ_NOTE, feeds: { dims: { an: 1 } } },
  { id: 'b_f_teach', section: 'strengths', type: 'frequency', prompt: 'Trained, taught or explained something to someone', help: FREQ_NOTE, feeds: { dims: { so: 1, le: 0.6 } } },
  { id: 'b_f_plan', section: 'strengths', type: 'frequency', prompt: 'Planned a schedule, budget, event or project', help: FREQ_NOTE, feeds: { dims: { ex: 1 } } },
  { id: 'b_f_idea', section: 'strengths', type: 'frequency', prompt: 'Came up with a new idea that was actually used', help: FREQ_NOTE, feeds: { dims: { cr: 1 } } },
  { id: 'b_f_persuade', section: 'strengths', type: 'frequency', prompt: 'Persuaded someone to change their mind, agree or buy', help: FREQ_NOTE, feeds: { dims: { so: 0.7, le: 1 } } },
  { id: 'b_f_learn', section: 'strengths', type: 'frequency', prompt: 'Learned a new tool, system or process quickly', help: FREQ_NOTE, feeds: { dims: { ad: 1 } } },
  { id: 'b_f_decide', section: 'strengths', type: 'frequency', prompt: 'Made a decision without having all the information', help: FREQ_NOTE, feeds: { dims: { le: 0.8, ad: 1 } } },
  { id: 'b_f_fix', section: 'strengths', type: 'frequency', prompt: 'Fixed or built something technical: software, equipment or a process', help: FREQ_NOTE, feeds: { dims: { an: 0.8, ex: 0.8 }, interests: { build: 1 } } },

  // ── Interests & motivations (10) ──────────────────────────────────────
  { id: 'c_activity', section: 'interests', type: 'rank', max: 3, prompt: 'Which would you most enjoy spending your working day doing? Pick your top 3 in order.', options: [
    { id: 'create', label: 'Designing something new', effect: { interests: { create: 1 } } },
    { id: 'help', label: 'Helping people solve problems', effect: { interests: { help: 1 } } },
    { id: 'analyse', label: 'Analysing information and finding patterns', effect: { interests: { analyse: 1 } } },
    { id: 'organise', label: 'Managing projects and coordinating people', effect: { interests: { organise: 1 } } },
    { id: 'build', label: 'Building, repairing or improving something', effect: { interests: { build: 1 } } },
    { id: 'lead', label: 'Leading, persuading or selling', effect: { interests: { lead: 1 } } }] },
  { id: 'c_likes', section: 'interests', type: 'likes', prompt: 'How would you feel about doing each of these at work?', help: 'Go with your first reaction. You don’t need to be good at something to like it. This gives you your Interest Code.' },
  { id: 'c_subjects', section: 'interests', type: 'chips', max: 5, prompt: 'Which subjects naturally interest you?', optional: true, options: ['Technology', 'People and psychology', 'Health and care', 'Money and business', 'Arts, music and media', 'Nature and environment', 'Education', 'Law and justice', 'Science', 'Sport and fitness', 'Food and hospitality', 'Building and engineering', 'Travel and transport'].map(l => ({ id: l, label: l })) },
  { id: 'c_values', section: 'interests', type: 'rank', max: 3, prompt: 'What matters most to you in your next job? Pick your top 3 in order.', options: ['Creativity', 'Financial security', 'Independence', 'Recognition', 'Making a difference', 'Stability', 'Learning and growth', 'Work-life balance', 'Variety', 'Leading others'].map(l => ({ id: l, label: l })) },
  { id: 'c_more', section: 'interests', type: 'chips', max: 3, prompt: 'What do you want MORE of in your working life?', options: ['Contact with people', 'Creative work', 'Problem solving', 'Responsibility', 'Flexibility', 'Learning', 'Being active or outdoors', 'Purpose', 'Quiet focus time'].map(l => ({ id: l, label: l })) },
  { id: 'c_less', section: 'interests', type: 'chips', max: 4, prompt: 'What do you want LESS of?', optional: true, options: ['Repetitive tasks', 'Sales targets', 'Conflict', 'Screen time', 'Travel', 'Shift work', 'Office politics', 'Physical strain', 'Customer complaints', 'Long hours'].map(l => ({ id: l, label: l })) },
  { id: 'c_place', section: 'interests', type: 'single', prompt: 'Where would you most like to work?', options: [
    { id: 'office', label: 'An office or studio' }, { id: 'home', label: 'From home' }, { id: 'outdoors', label: 'Outdoors' }, { id: 'site', label: 'A workshop, site or lab' },
    { id: 'moving', label: 'Out and about, visiting people' }, { id: 'mix', label: 'A mix' }] },
  { id: 'c_meaning', section: 'interests', type: 'scale', prompt: 'How important is it that your work clearly helps people or society?', ends: ['Not important', 'Essential'], feeds: { interests: { help: 1 } } },
  { id: 'c_expert', section: 'interests', type: 'scale', prompt: 'How much do you enjoy being the person people come to for answers?', ends: ['Not much', 'Love it'], feeds: { interests: { analyse: 0.6 }, dims: { so: 0.5 } } },
  { id: 'c_team', section: 'interests', type: 'single', prompt: 'What size of organisation appeals to you?', options: [
    { id: 'solo', label: 'Working for myself', effect: { style: { team: -0.6 }, tags: ['self-employed'] } },
    { id: 'small', label: 'A small team where I know everyone', effect: { style: { team: 0.3 } } },
    { id: 'large', label: 'A large organisation with clear structure', effect: { style: { flexible: -0.4 } } },
    { id: 'any', label: 'No strong preference' }] },
  { id: 'c_day', section: 'interests', type: 'text', optional: true, prompt: 'Describe a working day you would genuinely love.', placeholder: 'e.g. A mix of planning on my own in the morning and helping customers in the afternoon' },

  // ── Practical preferences & constraints (8) ───────────────────────────
  { id: 'e_country', section: 'preferences', type: 'single', prompt: 'Which country will you be working in?', options: ['UK', 'Ireland', 'US', 'Canada', 'Australia', 'New Zealand', 'Other'].map(l => ({ id: l, label: l })) },
  { id: 'e_mode', section: 'preferences', type: 'single', prompt: 'How do you want to work?', options: [
    { id: 'remote', label: 'Fully remote' }, { id: 'hybrid', label: 'Hybrid' }, { id: 'onsite', label: 'In person' }, { id: 'any', label: 'No preference' }] },
  { id: 'e_salary', section: 'preferences', type: 'text', prompt: 'What salary would you like to earn in your next career?', optional: true, placeholder: 'e.g. £35,000 or “at least what I earn now”' },
  { id: 'e_current', section: 'preferences', type: 'text', prompt: 'Roughly what do you earn now? (optional)', optional: true, help: 'Only used to check whether suggestions keep your income. Never shared.', placeholder: 'e.g. £28,000' },
  { id: 'e_paycut', section: 'preferences', type: 'single', prompt: 'Could you take a temporary pay cut to change careers?', options: [
    { id: 'no', label: 'No, I need to keep my income' }, { id: 'small', label: 'A small one (up to about 10%) for a short time' }, { id: 'yes', label: 'Yes, if the long-term move is worth it' }] },
  { id: 'e_retrain', section: 'preferences', type: 'single', prompt: 'How much retraining are you willing to do?', options: [
    { id: 'short', label: 'Short courses only (weeks)' }, { id: 'year', label: 'Up to a year, part-time' }, { id: 'formal', label: 'A full qualification or licence if needed' }] },
  { id: 'e_time', section: 'preferences', type: 'single', prompt: 'How soon do you want to be in your new career?', options: [
    { id: '3', label: 'As soon as possible (under 3 months)' }, { id: '6', label: '3 to 6 months' }, { id: '12', label: '6 to 12 months' }, { id: '24', label: '1 to 2 years' }, { id: '36', label: 'I’m flexible' }] },
  { id: 'e_never', section: 'preferences', type: 'chips', prompt: 'Any industries you would never consider?', optional: true, options: ['Sales', 'Finance', 'Healthcare', 'Hospitality', 'Retail', 'Construction', 'Technology', 'Education', 'Public sector', 'Manufacturing', 'Charity sector', 'Gambling', 'Defence'].map(l => ({ id: l, label: l })) },
]

export const ASSESSMENT_VERSION = 'ycda-1.6'

/**
 * Background questions a CV can answer. When we fill them from the person's CV, their ids
 * are listed in answers._cv and the screens are skipped: we don't ask what we already know.
 */
export const CV_PREFILL_IDS = ['d_titles', 'd_resp', 'd_years', 'd_edu', 'd_quals', 'd_tools', 'd_people', 'd_proud', 'e_country'] as const
export const filledFromCv = (a: Answers): string[] => (Array.isArray(a._cv) ? (a._cv as string[]) : [])
/** Questions already answered before the full assessment began (quick assessment, daily questions): never asked twice. */
export const knownBefore = (a: Answers): string[] => (Array.isArray(a._known) ? (a._known as string[]) : [])

/** True when this screen is shown for these answers. */
export const isShown = (q: Question, a: Answers) => !q.skipIf?.(a) && !filledFromCv(a).includes(q.id) && !knownBefore(a).includes(q.id)
export const questionsFor = (s: SectionId) => QUESTIONS.filter(q => q.section === s)

export type ExampleAnswer = Record<string, string>
export type Answer = string | string[] | number | null | ExampleAnswer
export type Answers = Record<string, Answer>

/** Frequency answers: 0-4, or 'na' for "Not experienced" (unknown, not weak). */
export const FREQUENCY = ['Rarely', 'Sometimes', 'Often', 'Regularly', 'It’s a big part of what I do']

export function isAnswered(q: Question, a: Answer | undefined): boolean {
  if (a == null) return false
  if (q.type === 'example') {
    if (typeof a === 'string') return a.trim().length > 10 // an older typed answer, or one filled from the CV
    return Object.entries(a as ExampleAnswer).some(([k, v]) => String(v || '').trim().length > (k === 'note' || !q.detail?.find(d => d.name === k)?.choices ? 10 : 2))
  }
  if (q.type === 'cv') return true
  if (q.type === 'mostleast') { const v = a as ExampleAnswer; return (q.groups ?? []).filter(g => v[`${g.id}m`] && v[`${g.id}l`]).length >= Math.ceil((q.groups?.length ?? 0) * 0.8) }
  if (q.type === 'grid' || q.type === 'pairs') return Object.values(a as ExampleAnswer).filter(Boolean).length >= Math.ceil((q.items?.length ?? 0) * 0.8)
  if (q.type === 'likes') return Object.values(a as ExampleAnswer).filter(Boolean).length >= Math.ceil(LIKES_ITEMS.length / 2)
  if (Array.isArray(a)) return a.filter(Boolean).length > 0
  return String(a).trim().length > 0
}
