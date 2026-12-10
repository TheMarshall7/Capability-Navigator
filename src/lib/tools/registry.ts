import type { ToolDef } from './types'

const PATHWAY_FIELD = { name: 'target', label: 'Target role', type: 'text' as const, placeholder: 'e.g. Learning Designer', prefill: 'topPathway' as const, required: true }

const BASE_TOOLS: ToolDef[] = [
  // ── No-paper pathways ──────────────────────────────────────────────────────
  {
    slug: 'credential-bridge',
    title: 'Credential Bridge',
    tagline: 'Find out if you really need that qualification, and how to qualify without it.',
    category: 'credentials',
    icon: 'BadgeCheck',
    howTo: 'Enter the role you want and any qualification you think you’re missing. We’ll show what employers actually require and how to present your experience as equivalent.',
    fields: [
      PATHWAY_FIELD,
      { name: 'missing', label: 'Qualifications you think you lack (optional)', type: 'textarea', placeholder: 'e.g. CIPD Level 5, a degree in education, PMP' },
      { name: 'country', label: 'Country', type: 'select', options: ['UK', 'US', 'Canada', 'Australia', 'Ireland', 'Other'], required: true },
    ],
    context: ['profile', 'cv', 'role'],
    live: 'postings',
    cta: 'Build my bridge',
    instructions: `Help a career-changer who has the capability but lacks formal credentials.
Produce sections in this order:
1. "score" titled "How much the paper matters", 0-100 where low = rarely required.
2. "meter" titled "Required vs preferred", for each relevant credential, value = estimated % of postings that REQUIRE it (not just prefer it). If LIVE POSTING DATA is provided, base the numbers on it and say so in the note; otherwise label each note "estimate".
3. "cards" titled "Your equivalent evidence", for each missing credential, the user's real experience that substitutes for it (only use evidence present in their profile/CV; never invent).
4. "copy" titled "CV line", a ready sentence presenting equivalent experience.
5. "copy" titled "Cover letter line".
6. "copy" titled "Interview answer: 'Do you have X?'", confident, honest, 60-90 words.
7. "steps" titled "Fastest legitimate path (if it's truly required)", micro-credentials, short courses, apprenticeships, recognition of prior learning (RPL/APEL); include rough cost and time in "when".
8. "cards" titled "Proof you can build instead of paper" (2-3 cards): title = the specific piece (e.g. "6-page design case study of the [project] extension"), body = what goes in it section by section in the format their target field expects, drawn from their real experience, and which requirement it answers; meta = time to make; tag = "Build it in the Portfolio Piece Builder".`,
  },

  // ── Know yourself ──────────────────────────────────────────────────────────
  {
    slug: 'energy-audit',
    title: 'Energy Audit',
    tagline: 'Discover which kinds of work light you up, and which drain you.',
    category: 'discover',
    icon: 'BatteryCharging',
    howTo: 'Add 5 to 10 things you did at work or home recently and slide how each one made you feel. We’ll find the pattern.',
    fields: [{ name: 'tasks', label: 'Recent tasks and how they felt', type: 'ratedList', placeholder: 'e.g. Planning the team schedule', required: true }],
    context: ['profile', 'pathways'],
    cta: 'Find my pattern',
    instructions: `The user rated recent tasks from -2 (very draining) to +2 (very energising).
Sections: "meter" titled "Your energy by type of work" (group tasks into 4-6 work types; value 0-100 = energy); "cards" titled "What energises you" (patterns, with why); "cards" titled "What drains you"; "compare" titled "Pathway energy fit" with columns ["Energy fit","Why"] and one row per pathway from context; "list" style "check" titled "Design your next role around" (3-5 non-negotiables).`,
  },
  {
    slug: 'values-match',
    title: 'Values Match',
    tagline: 'Check each pathway against what matters most to you.',
    category: 'discover',
    icon: 'Scale',
    howTo: 'Pick the five things that matter most to you in work. We’ll score each of your pathways against them.',
    fields: [
      { name: 'values', label: 'Your top values (pick up to 5)', type: 'chips', max: 5, required: true, options: ['Autonomy', 'Stability', 'High pay', 'Helping people', 'Creativity', 'Status', 'Work-life balance', 'Learning', 'Leadership', 'Remote work', 'Variety', 'Mission/impact', 'Teamwork', 'Recognition', 'Security', 'Flexibility'] },
      { name: 'dealbreakers', label: 'Any deal-breakers? (optional)', type: 'textarea', placeholder: 'e.g. no weekend work, no sales targets' },
    ],
    context: ['pathways', 'profile'],
    cta: 'Score my pathways',
    instructions: `Sections: "meter" titled "Values fit by pathway" (one bar per pathway, value 0-100, note = biggest tension); "compare" titled "Value by value" with columns = pathway titles (max 4) and one row per chosen value with short verdicts like "Strong", "Mixed, depends on employer"; "list" style "warn" titled "Watch-outs"; "text" titled "Our read", 2-3 sentences, honest.`,
  },
  {
    slug: 'capability-heatmap',
    title: 'Capability Heat Map',
    tagline: 'See your strongest abilities against what the market wants.',
    category: 'discover',
    icon: 'Flame',
    howTo: 'Just press the button, we use your capability profile. Optionally add a role to compare against.',
    fields: [{ name: 'target', label: 'Compare against a role (optional)', type: 'text', placeholder: 'e.g. Operations Manager', prefill: 'topPathway' }],
    context: ['profile', 'pathways', 'cv'],
    cta: 'Map my capabilities',
    instructions: `Sections: "meter" titled "Your strength" (each capability 0-100 from evidence depth); "meter" titled "Market demand" (same capabilities, estimated demand 0-100, note "estimate"); "cards" titled "Lead with these" (high strength + high demand); "cards" titled "Hidden gems" (high strength, under-used); "list" style "bullet" titled "Worth building" (high demand, lower strength).`,
  },
  {
    slug: 'what-if',
    title: 'What-If Explorer',
    tagline: 'Type any job title and see how close you already are.',
    category: 'discover',
    icon: 'Telescope',
    howTo: 'Type any job you’re curious about, even one we didn’t suggest. We’ll show your overlap, gaps and a starter plan.',
    fields: [{ name: 'target', label: 'Job title to explore', type: 'text', placeholder: 'e.g. UX Researcher', required: true }],
    context: ['profile', 'cv', 'role'],
    cta: 'Explore this role',
    instructions: `Sections: "score" titled "Capability overlap" (0-100, honest); "text" titled "What this job really is" (plain English, day to day); "list" style "check" titled "What you already have"; "list" style "warn" titled "Gaps to close"; "compare" titled "Reality check" columns ["Detail"] rows Typical salary (estimate), Time to transition, Difficulty, Entry routes; "steps" titled "30-60-90 day starter plan".`,
  },

  // ── Evidence ───────────────────────────────────────────────────────────────
  {
    slug: 'achievement-miner',
    title: 'Achievement Miner',
    tagline: 'Turn vague memories into specific, measurable wins.',
    category: 'evidence',
    icon: 'Pickaxe',
    howTo: 'Describe something you did, however small or vague. We’ll dig out the numbers and turn it into strong CV bullets and an interview story.',
    fields: [
      { name: 'memory', label: 'What did you do?', type: 'textarea', placeholder: 'e.g. I ran the school play every year', required: true },
      { name: 'details', label: 'Any details you remember (optional)', type: 'textarea', placeholder: 'How many people? Budget? What changed because of you?' },
    ],
    context: ['profile', 'pathways'],
    saveAs: 'story',
    cta: 'Mine this achievement',
    instructions: `Never invent numbers. Where a number is missing, use a placeholder like [X people] and ask for it.
Sections: "list" style "number" titled "Questions to sharpen this" (3-5 probing questions); "beforeAfter" titled "CV bullets" (before = their phrasing, after = quantified version, why = which capability it proves); "story" titled "Interview story (STAR)" with capability; "chips" titled "Capabilities this proves".`,
  },
  {
    slug: 'star-story',
    title: 'STAR Story Builder',
    tagline: 'Shape any experience into an interview-ready story.',
    category: 'evidence',
    icon: 'BookOpen',
    howTo: 'Tell us what happened in your own words, and which skill you want it to show. We’ll structure it as Situation, Task, Action, Result.',
    fields: [
      { name: 'experience', label: 'What happened?', type: 'textarea', required: true, placeholder: 'Tell it like you would to a friend' },
      { name: 'capability', label: 'Skill you want it to show', type: 'text', placeholder: 'e.g. stakeholder management' },
    ],
    context: ['pathways'],
    saveAs: 'story',
    cta: 'Build my story',
    instructions: `Sections: "story" (STAR, first person, natural spoken English, result quantified only if given); "copy" titled "90-second spoken version"; "list" style "bullet" titled "Questions this story answers" (5 common interview questions); "list" style "check" titled "Make it stronger" (2-3 tips).`,
  },
  {
    slug: 'portfolio-piece',
    title: 'Portfolio Piece Builder',
    tagline: 'Turn “build a portfolio” into a finished piece employers in your field expect.',
    category: 'evidence',
    icon: 'Briefcase',
    howTo: 'Enter the role you’re aiming for and, if you like, the gap you want to prove or an idea you have. We’ll plan the exact piece, draft its write-up from your real experience and add it to your portfolio page.',
    fields: [
      PATHWAY_FIELD,
      { name: 'prove', label: 'What should it prove? (optional)', type: 'text', placeholder: 'e.g. design development, stakeholder management, SQL', help: 'Leave blank and we’ll pick your biggest gap for this role.' },
      { name: 'idea', label: 'An idea or past project to build it from (optional)', type: 'textarea', placeholder: 'e.g. the kitchen extension I designed for my parents, a rota system I built at work' },
      { name: 'time', label: 'Time you can give it', type: 'select', options: ['One evening', 'A weekend', '2-3 weekends', 'A month of evenings'], required: true },
    ],
    context: ['profile', 'pathways', 'cv', 'role'],
    saveAs: 'portfolio',
    cta: 'Plan my piece',
    instructions: `Design ONE portfolio piece this person can finish in the time they gave, in the exact format employers in the target field expect, built from their real experience (their idea if given, otherwise the best project in their CV/profile). Examples of field formats: architecture = design case study (brief, site analysis, plans, sections, process sketches, outcome) as a PDF and web page; UX = case study with research, wireframes, testing, outcome; data = notebook plus a one-page findings summary; learning design = a short module plus a design document; operations = a process map and SOP with before/after.
Never invent facts. Put [placeholders] where they need to add their own numbers, dates or images.
Sections in order:
1. "text" titled "Your piece" (2-4 sentences): what it is, who it's for, which gap it proves and why it suits THIS person (use their interests, working style and strengths from the assessment).
2. "cards" titled "What goes in it" (4-7 cards, one per part, in order): title = the part (e.g. "Page 2: Site analysis"), body = exactly what to put there, with a first draft of the words from their experience where possible, meta = format and length (e.g. "1 page, 2 diagrams"), tag = what it shows.
3. "steps" titled "Build it" (4-7 steps fitting their time): body = how to do it, with free tools named (e.g. Canva, Figma, SketchUp Free, Google Colab); when = time for that step.
4. "copy" titled "Portfolio page write-up": a ready case-study write-up of 90-140 words, first person, structured as problem, what I did, result, with [placeholders] for anything not given.
5. "copy" titled "CV or LinkedIn line" (one line).
6. "copy" titled "How to talk about it in an interview (60 seconds)".
7. "chips" titled "Skills it shows" (4-8).
8. "list" style "check" titled "Before you share it" (4-6 full-sentence checks specific to this piece).`,
  },
  {
    slug: 'hobby-translator',
    title: 'Hobby-to-Skill Translator',
    tagline: 'Your side projects are real evidence, say it professionally.',
    category: 'evidence',
    icon: 'Gamepad2',
    howTo: 'Describe a hobby, side project or volunteer role. We’ll translate it into professional skills and wording you can use.',
    fields: [{ name: 'hobby', label: 'Hobby, side project or volunteering', type: 'textarea', required: true, placeholder: 'e.g. I run a 2,000-member Discord server for a game' }],
    context: ['pathways'],
    cta: 'Translate it',
    instructions: `Sections: "cards" titled "Professional skills this shows" (title = skill, body = how, tag = relevant pathway if any); "copy" titled "CV entry"; "copy" titled "LinkedIn 'Projects' entry"; "copy" titled "How to mention it in an interview"; "list" style "warn" titled "Don't overclaim" (honest limits).`,
  },
  {
    slug: 'gap-explainer',
    title: 'Gap Explainer',
    tagline: 'Confident, honest wording for career breaks and short stints.',
    category: 'evidence',
    icon: 'CalendarRange',
    howTo: 'Tell us about the gap or short role. We’ll give you calm, honest wording for your CV, LinkedIn and interviews.',
    fields: [
      { name: 'period', label: 'When', type: 'text', placeholder: 'e.g. Mar 2022 to Jan 2023', required: true },
      { name: 'reason', label: 'What happened (only share what you’re comfortable with)', type: 'select', options: ['Caring responsibilities', 'Health', 'Redundancy / layoff', 'Travel', 'Study', 'Relocation', 'Burnout / reset', 'Short role that didn\'t work out', 'Other'], required: true },
      { name: 'during', label: 'Anything you did during it (optional)', type: 'textarea', placeholder: 'Courses, volunteering, projects, caring tasks…' },
    ],
    context: ['pathways'],
    cta: 'Write my wording',
    instructions: `Never require the user to disclose health details. Keep it short, positive, forward-looking.
Describe the gap ONLY with what the user selected and wrote. Never call it "planned", "intentional", "resolved" or anything else they did not say. If they gave little detail, keep the wording neutral and add a [what you did during this time] placeholder.
No value judgements about the gap either ("valuable period", "the right decision", "gave me clarity", "now behind me") unless the user said so. Confident and matter-of-fact beats spin.
Sections: "copy" titled "CV line"; "copy" titled "LinkedIn wording"; "copy" titled "Interview answer (30 seconds)"; "list" style "check" titled "Skills you can honestly claim from this time" (only from what they wrote they did; if they wrote nothing useful, title it "Questions to jog your memory" and list 4-5 questions that help them find real skills from that time instead); "list" style "warn" titled "Avoid saying".`,
  },

  // ── Get seen ───────────────────────────────────────────────────────────────
  {
    slug: 'linkedin-makeover',
    title: 'LinkedIn Makeover',
    tagline: 'Rewrite your headline and About for the role you want.',
    category: 'visibility',
    icon: 'Linkedin',
    howTo: 'Paste your current LinkedIn headline and About section (or leave blank). We’ll rewrite them for your target role and score the change.',
    fields: [
      PATHWAY_FIELD,
      { name: 'headline', label: 'Current headline (optional)', type: 'text', placeholder: 'e.g. English Teacher at Northfield Academy' },
      { name: 'about', label: 'Current About section (optional)', type: 'textarea' },
    ],
    context: ['profile', 'cv'],
    cta: 'Make me over',
    instructions: `Sections: "meter" titled "Recruiter findability" with bars "Before" and "After" (0-100) and notes; "copy" titled "New headline" (max 220 chars); "beforeAfter" titled "Headline options" (3 alternatives); "copy" titled "New About section" (first person, 1,000-1,600 chars, hook first line); "list" style "check" titled "Experience section rewrites" (3-5 bullet rewrites); "chips" titled "Skills to add"; "list" style "number" titled "This week on LinkedIn" (3 actions).`,
  },
  {
    slug: 'pitch-builder',
    title: 'Personal Pitch Builder',
    tagline: 'Know exactly what to say when someone asks “so what do you do?”',
    category: 'visibility',
    icon: 'Mic',
    howTo: 'Tell us where you’ll use it. We’ll write 30-second, 60-second and written versions in your voice.',
    fields: [
      PATHWAY_FIELD,
      { name: 'setting', label: 'Where will you use it?', type: 'select', options: ['Networking event', 'Interview opener', 'Email introduction', 'Coffee chat', 'Career fair'], required: true },
    ],
    context: ['profile', 'role'],
    cta: 'Write my pitch',
    instructions: `Sections: "copy" titled "30-second pitch"; "copy" titled "60-second pitch"; "copy" titled "Written intro (email/DM)"; "list" style "check" titled "Delivery tips"; "list" style "bullet" titled "Follow-up questions to expect".`,
  },
  {
    slug: 'jd-decoder',
    title: 'Job Description Decoder',
    tagline: 'Paste any job ad, see what it really wants and how you match.',
    category: 'visibility',
    icon: 'ScanText',
    howTo: 'Copy a job advert from any site and paste it below. We’ll split must-haves from nice-to-haves and show your match.',
    fields: [{ name: 'jd', label: 'Job advert text', type: 'textarea', required: true, placeholder: 'Paste the full job description here' }],
    context: ['profile', 'cv'],
    cta: 'Decode it',
    instructions: `Sections: "score" titled "Your match" (0-100 honest); "list" style "check" titled "Must-haves you meet"; "list" style "warn" titled "Must-haves you're missing"; "list" style "bullet" titled "Nice-to-haves (don't let these stop you)"; "cards" titled "Hidden expectations" (what the wording really means); "list" style "warn" titled "Red flags" (or say none found); "chips" titled "Keywords to mirror"; "text" titled "Should you apply?" (direct advice).`,
  },
  {
    slug: 'outreach-writer',
    title: 'Networking Message Writer',
    tagline: 'Messages that get replies from people in your target field.',
    category: 'visibility',
    icon: 'Send',
    howTo: 'Tell us who you’re contacting and why. We’ll write a short, genuine message plus a follow-up.',
    fields: [
      { name: 'who', label: 'Who are you contacting?', type: 'text', required: true, placeholder: 'e.g. Senior Learning Designer at a fintech' },
      { name: 'hook', label: 'Something specific about them (optional)', type: 'textarea', placeholder: 'A post they wrote, shared background, mutual connection…' },
      { name: 'ask', label: 'What do you want?', type: 'select', options: ['15-minute chat', 'Advice on breaking in', 'Referral', 'Feedback on my portfolio', 'Just to connect'], required: true },
    ],
    context: ['pathways', 'role'],
    cta: 'Write my message',
    instructions: `Short, human, specific, no flattery overload. Sections: "copy" titled "LinkedIn connection note (under 300 chars)"; "copy" titled "Message"; "copy" titled "Follow-up (if no reply in a week)"; "list" style "number" titled "Questions to ask on the call"; "list" style "check" titled "After the chat".`,
  },

  // ── Job search ─────────────────────────────────────────────────────────────
  {
    slug: 'job-tailor',
    title: 'Tailor to This Job',
    tagline: 'Adapt your CV summary and bullets to one specific posting.',
    category: 'jobsearch',
    icon: 'Wand2',
    howTo: 'Paste the job advert. We’ll rewrite your summary and strongest bullets to match it, then you can open the full CV Builder.',
    fields: [{ name: 'jd', label: 'Job advert text', type: 'textarea', required: true }],
    context: ['profile', 'cv'],
    cta: 'Tailor my CV',
    instructions: `Never invent experience. Sections: "score" titled "Match after tailoring"; "copy" titled "Tailored summary"; "beforeAfter" titled "Bullet rewrites" (5 max, before from CV, after mirrors posting language); "chips" titled "Keywords now covered"; "list" style "warn" titled "Still missing (address in cover letter)"; "copy" titled "Cover letter opening paragraph".`,
  },
  {
    slug: 'rejection-debrief',
    title: 'Rejection Debrief',
    tagline: 'Turn a “no” into your next better attempt.',
    category: 'jobsearch',
    icon: 'RotateCcw',
    howTo: 'Tell us which stage you reached and any feedback. We’ll help you work out what to adjust, kindly and practically.',
    fields: [
      { name: 'role', label: 'Role you applied for', type: 'text', required: true },
      { name: 'stage', label: 'Stage reached', type: 'select', options: ['No reply to application', 'Rejected after application', 'After phone screen', 'After first interview', 'After final interview', 'After a task/assessment'], required: true },
      { name: 'feedback', label: 'Any feedback or your gut feeling (optional)', type: 'textarea' },
    ],
    context: ['profile', 'pathways'],
    cta: 'Debrief',
    instructions: `Warm, honest, practical. Sections: "text" titled "First, perspective" (normalise, 2-3 sentences, include that rejections are common in career changes); "cards" titled "Most likely reasons" (tag = likelihood High/Medium/Low); "list" style "check" titled "Adjust before your next application"; "copy" titled "Feedback request email"; "steps" titled "Next 7 days".`,
  },
  {
    slug: 'salary-reality',
    title: 'Salary Reality Check',
    tagline: 'Honest pay ranges for your pathway and where you live.',
    category: 'jobsearch',
    icon: 'PoundSterling',
    howTo: 'Enter the role and your location. We’ll show realistic pay at entry and later, including any temporary dip.',
    fields: [
      PATHWAY_FIELD,
      { name: 'location', label: 'Location', type: 'text', required: true, placeholder: 'e.g. Manchester, UK' },
      { name: 'current', label: 'Your current salary (optional)', type: 'text', placeholder: 'e.g. £34,000' },
    ],
    context: ['role'],
    live: 'salary',
    cta: 'Check pay',
    instructions: `If LIVE SALARY DATA is provided, use it and cite it. Otherwise give ranges clearly labelled as estimates.
Sections: "compare" titled "Pay by stage" columns ["Range","Notes"] rows Entry, 2-3 years, Senior; "meter" titled "Compared with now" ONLY when the user gave a current salary (bars for Entry, Year 2, Year 5 as % of a scale where current = 50); if no current salary was given, OMIT this section entirely, never guess one; "text" titled "The honest picture" (dip or not, when you'd pass current pay; without a current salary, say what figure to compare against); "list" style "check" titled "Ways to enter at a higher level" (each item says what to do and roughly how long it takes, e.g. "2-3 weeks").`,
  },

  // ── Decisions ──────────────────────────────────────────────────────────────
  {
    slug: 'offer-compare',
    title: 'Offer Comparison',
    tagline: 'Weigh up offers on what actually matters to you.',
    category: 'decisions',
    icon: 'GitCompare',
    howTo: 'Describe each offer in a sentence or two (pay, role, commute, anything else). We’ll compare them against your priorities.',
    fields: [
      { name: 'offerA', label: 'Offer A', type: 'textarea', required: true, placeholder: 'e.g. Learning Designer, £38k, hybrid 2 days, 45 min commute, small startup' },
      { name: 'offerB', label: 'Offer B', type: 'textarea', required: true },
      { name: 'offerC', label: 'Offer C (optional)', type: 'textarea' },
      { name: 'priorities', label: 'Your priorities', type: 'chips', max: 5, options: ['Pay', 'Growth', 'Stability', 'Flexibility', 'Commute', 'Mission', 'Team', 'Learning', 'Title', 'Benefits'] },
    ],
    context: ['pathways'],
    cta: 'Compare offers',
    instructions: `Sections: "compare" titled "Side by side" columns = offers, rows = key factors incl. each priority; "meter" titled "Weighted fit" (one bar per offer 0-100); "text" titled "Our recommendation" (direct, with reasoning); "list" style "bullet" titled "Questions to ask before deciding".`,
  },
  {
    slug: 'negotiation-coach',
    title: 'Salary Negotiation Coach',
    tagline: 'A script, the numbers and answers to every push-back.',
    category: 'decisions',
    icon: 'Handshake',
    howTo: 'Enter the offer and what you’d like. We’ll give you a word-for-word script and responses to common push-backs.',
    fields: [
      { name: 'role', label: 'Role and company', type: 'text', required: true },
      { name: 'offer', label: 'Offer you received', type: 'text', required: true, placeholder: 'e.g. £36,000' },
      { name: 'want', label: 'What you’d like', type: 'text', placeholder: 'e.g. £40,000 or extra training budget' },
      { name: 'location', label: 'Location', type: 'text' },
    ],
    context: ['profile'],
    cta: 'Coach me',
    instructions: `Sections: "compare" titled "Your numbers" columns ["Amount","Why"] rows Ask, Target, Walk-away (estimates labelled); "copy" titled "Opening script (phone or video)"; "copy" titled "Email version"; "cards" titled "If they say…" (title = push-back, body = your response); "list" style "check" titled "Beyond salary to negotiate".`,
  },
  {
    slug: 'income-keeper',
    title: 'Income Keeper',
    tagline: 'Change career without losing the pay you need.',
    category: 'decisions',
    icon: 'PiggyBank',
    howTo: 'Tell us what you earn now and the least you could live on. We’ll compare your pathways and show which routes keep your income safe, and how.',
    fields: [
      { name: 'current', label: 'What you earn now (per year)', type: 'text', required: true, placeholder: 'e.g. £32,000' },
      { name: 'floor', label: 'The least you could live on (per year)', type: 'text', required: true, placeholder: 'e.g. £27,000' },
      { name: 'location', label: 'Where you’ll work', type: 'text', placeholder: 'e.g. Bristol, UK or remote' },
      { name: 'target', label: 'Pathway to focus on (optional)', type: 'text', prefill: 'topPathway' },
    ],
    context: ['pathways', 'profile', 'role'],
    live: 'salary',
    cta: 'Protect my income',
    instructions: `Help a career changer protect their income. Use the user's real figures; if LIVE SALARY DATA is given, use it and say so, otherwise label figures as estimates.
Sections in order:
1. "compare" titled "Your pathways vs your pay floor" with columns ["Entry pay","vs now","Above your floor?","Back to current pay in"] and one row per pathway from context (and the focus pathway if not listed).
2. "score" titled "Income safety for <focus pathway>" (100 = no pay drop at all; 0 = falls well below their floor), note explains.
3. "cards" titled "Routes that keep your income" (3-5): e.g. internal move, bridge role, part-time study while employed, contract or freelance work, negotiating a higher starting point. title = route, body = how it works for THIS person and how long it takes (e.g. "3-6 months"), tag = expected pay effect, meta = effort.
4. "steps" titled "Month-by-month money plan" (4-6 steps, when = month range) covering savings buffer, when to apply, when to switch.
5. "list" style "warn" titled "Watch out for".
6. "copy" titled "What to say when asked about salary expectations".`,
  },
  {
    slug: 'career-compare',
    title: 'Career Compare',
    tagline: 'Put 2 or 3 careers side by side and see which really suits you.',
    category: 'decisions',
    icon: 'GitCompare',
    howTo: 'Pick two or three careers. We compare pay, time to get there, cost, day-to-day work and fit with you, then simulate a week in each.',
    fields: [
      { name: 'careerA', label: 'Career 1', type: 'text', required: true, prefill: 'topPathway' },
      { name: 'careerB', label: 'Career 2', type: 'text', required: true, prefill: 'pathway2' },
      { name: 'careerC', label: 'Career 3 (optional)', type: 'text', prefill: 'pathway3' },
      { name: 'priorities', label: 'What matters most to you', type: 'chips', max: 4, options: ['Pay', 'Speed to switch', 'Low cost', 'Work-life balance', 'Job security', 'Meaningful work', 'Remote work', 'Growth', 'Using my strengths'] },
    ],
    context: ['profile', 'pathways', 'role', 'cv'],
    cta: 'Compare them',
    instructions: `Compare the careers for THIS person, using their real experience. Label market figures as estimates.
Sections in order:
1. "compare" titled "Side by side" with one column per career (column header = career name) and rows: "Your match", "Time to job-ready", "Retraining cost", "Entry pay", "Pay after 3 years", "Day-to-day work", "Job security", "Fit with your priorities".
2. "meter" titled "Overall fit for you" with one bar per career (0-100), note = the main reason.
3. "cards" titled "A week in each" (one card per career): body = a realistic Monday-to-Friday sketch in 3-4 sentences, what they'd enjoy and what might frustrate them based on their energy and values; tag = "Best for: …".
4. "cards" titled "What if it goes wrong?" (one per career): the fallback plan and what transfers.
5. "text" titled "Our honest recommendation": which to try first and why, and a cheap way to test it in 2 weeks.`,
  },
  {
    slug: 'side-step-finder',
    title: 'Stepping-Stone Finder',
    tagline: 'Can’t jump straight across? Find the roles in between.',
    category: 'decisions',
    icon: 'Footprints',
    howTo: 'Enter your target role. We’ll find bridge roles you could get sooner that move you closer to it.',
    fields: [PATHWAY_FIELD],
    context: ['profile', 'role', 'cv'],
    cta: 'Find stepping stones',
    instructions: `Sections: "steps" titled "Your route" (current → bridge role(s) → target, each with when = typical time); "cards" titled "Bridge roles" (title = role, body = why it bridges and what it adds, tag = overlap % estimate, meta = typical pay estimate); "list" style "check" titled "How to choose"; "text" titled "Fastest realistic route".`,
  },

  // ── Learning ───────────────────────────────────────────────────────────────
  {
    slug: 'course-finder',
    title: 'Course Finder',
    tagline: 'Courses ranked by cost, time and whether employers care.',
    category: 'learning',
    icon: 'GraduationCap',
    howTo: 'Enter the skill gap you want to close and your budget. We’ll suggest learning that employers actually value.',
    fields: [
      { name: 'skill', label: 'Skill to learn', type: 'text', required: true, placeholder: 'e.g. Articulate Storyline' },
      PATHWAY_FIELD,
      { name: 'budget', label: 'Budget', type: 'select', options: ['Free only', 'Under £100', 'Under £500', 'Flexible'], required: true },
      { name: 'time', label: 'Time per week', type: 'select', options: ['1-2 hours', '3-5 hours', '6-10 hours', '10+ hours'], required: true },
    ],
    context: ['role'],
    cta: 'Find courses',
    instructions: `Only name well-known, real providers (e.g. Coursera, LinkedIn Learning, FutureLearn, edX, Google, HubSpot Academy, official vendor academies, Open University). Say "check current price" rather than inventing exact prices.
Sections: "cards" titled "Recommended" (title = course/provider, body = why, tag = Free/Paid, meta = time estimate); "meter" titled "Employer value" (per course 0-100, note why); "list" style "check" titled "Learn by doing instead" (projects); "text" titled "Our pick".`,
  },

  // ── Support ────────────────────────────────────────────────────────────────
  {
    slug: 'reference-prep',
    title: 'Reference Prep Kit',
    tagline: 'Brief your referees so they back your new direction.',
    category: 'support',
    icon: 'Users',
    howTo: 'Tell us who your referee is and the role you’re going for. We’ll write a friendly briefing note to send them.',
    fields: [
      { name: 'referee', label: 'Your referee (role/relationship)', type: 'text', required: true, placeholder: 'e.g. my former head of department' },
      PATHWAY_FIELD,
    ],
    context: ['profile'],
    cta: 'Write my briefing',
    instructions: `Sections: "copy" titled "Message asking them to be a referee"; "copy" titled "Briefing note to send them"; "list" style "check" titled "Examples they could mention" (from the user's real capabilities); "list" style "bullet" titled "Questions they might be asked".`,
  },
  {
    slug: 'family-explainer',
    title: 'Family Plan Explainer',
    tagline: 'Help the people closest to you understand and support the move.',
    category: 'support',
    icon: 'Home',
    howTo: 'Tell us who you’re explaining it to and their main worry. We’ll write a clear, reassuring summary of your plan.',
    fields: [
      PATHWAY_FIELD,
      { name: 'audience', label: 'Who is it for?', type: 'select', options: ['Partner', 'Parents', 'Children', 'Friends', 'Whole household'], required: true },
      { name: 'worry', label: 'Their biggest worry (optional)', type: 'text', placeholder: 'e.g. money, risk, time' },
    ],
    context: ['pathways', 'profile'],
    cta: 'Explain my plan',
    instructions: `Warm, plain language. Sections: "text" titled "The plan in one paragraph"; "steps" titled "Timeline" (when = month ranges); "cards" titled "What it means for us" (money, time, routine); "copy" titled "Answer to the big worry"; "list" style "check" titled "How you can help".`,
  },

  // ── Already employed ───────────────────────────────────────────────────────
  {
    slug: 'internal-move',
    title: 'Internal Move Planner',
    tagline: 'Move into a new role inside your current employer.',
    category: 'employed',
    icon: 'Building2',
    howTo: 'Tell us your current role and the internal role or team you want. We’ll plan who to talk to and how to pitch it.',
    fields: [
      { name: 'current', label: 'Current role', type: 'text', required: true, prefill: 'role' },
      { name: 'target', label: 'Role or team you want', type: 'text', required: true },
      { name: 'culture', label: 'Anything about your workplace (optional)', type: 'textarea', placeholder: 'Size, how internal moves usually happen, your relationship with your manager' },
    ],
    context: ['profile'],
    cta: 'Plan my move',
    instructions: `Sections: "steps" titled "Your 8-week plan"; "cards" titled "Who to talk to" (title = person/role, body = what to ask); "copy" titled "How to raise it with your manager"; "list" style "check" titled "Prove it before you move" (stretch tasks, shadowing); "list" style "warn" titled "Handle with care".`,
  },
  {
    slug: 'promotion-readiness',
    title: 'Promotion Readiness',
    tagline: 'How ready you are for the next level, and what closes the gap.',
    category: 'employed',
    icon: 'TrendingUp',
    howTo: 'Enter your current role and the next level up. We’ll score your readiness and build a plan to close the gaps.',
    fields: [
      { name: 'current', label: 'Current role', type: 'text', required: true, prefill: 'role' },
      { name: 'next', label: 'Next level role', type: 'text', required: true, placeholder: 'e.g. Senior Operations Manager' },
    ],
    context: ['profile', 'cv'],
    cta: 'Check my readiness',
    instructions: `Sections: "score" titled "Promotion readiness"; "meter" titled "By competency" (5-7 competencies for the next level); "list" style "check" titled "Already showing"; "list" style "warn" titled "Gaps"; "steps" titled "90-day plan"; "copy" titled "How to ask for the promotion".`,
  },
]

/** High-stakes tools run on the stronger "pro" model and get a self-review pass. */
// Pro has a small daily request limit, so it is kept for the tools where writing quality matters most.
const PRO_TOOLS = new Set(['job-tailor', 'linkedin-makeover', 'pitch-builder', 'negotiation-coach', 'portfolio-piece'])

/** Tools grounded in the official ESCO skills taxonomy for the target role. */
const SKILL_GROUNDED = new Set([
  'credential-bridge', 'capability-heatmap', 'what-if', 'linkedin-makeover', 'jd-decoder',
  'side-step-finder', 'course-finder', 'promotion-readiness', 'internal-move', 'job-tailor', 'portfolio-piece',
])

/** Extra live market data beyond what each tool declares. */
const EXTRA_LIVE: Record<string, ToolDef['live']> = { 'negotiation-coach': 'salary' }

export const TOOLS: ToolDef[] = BASE_TOOLS.map(t => ({
  ...t,
  tier: t.tier ?? (PRO_TOOLS.has(t.slug) ? 'pro' : 'fast'),
  skills: t.skills ?? SKILL_GROUNDED.has(t.slug),
  live: t.live ?? EXTRA_LIVE[t.slug],
}))

export const TOOL_MAP: Record<string, ToolDef> = Object.fromEntries(TOOLS.map(t => [t.slug, t]))
