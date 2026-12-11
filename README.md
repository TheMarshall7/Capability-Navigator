# Youbility

> Discover what you're capable of becoming — not just what you've already done.

---

## What This Is

Youbility is an AI-powered capability discovery and career transition platform.

It is **not** a job board.  
It is **not** a recruiter.  
It is **not** a personality test.

Its purpose is to help users understand what they are genuinely capable of becoming — based on their CV, work history, interests, hobbies, values, work style, and goals. The emotional target is for users to say: *"This understands me better than my CV."*

---

## Core Philosophy

**People are not job titles.**  
CVs mostly show what someone has done, not what they could become. A teacher's CV looks like a teacher's CV — it doesn't reveal the instructional designer, the product manager, or the customer success professional hiding inside eight years of complex human work.

**The app should:**
- Identify transferable capabilities and hidden strengths
- Suggest realistic career pathways the user may not have considered
- Generate a transition roadmap that is practical, low-cost, and achievable
- Use hobbies, interests, and side projects as genuine evidence of capability
- Never rank, score, or reject a human being

**The tone must be empowering, not judgemental.**  
Every piece of output should read like it was written by a brilliant, honest mentor — not an algorithm sorting people into buckets.

---

## Version 1 User Journey

```
1. Landing page
2. Sign up / log in
3. Upload or paste CV
4. Complete 7-section questionnaire (~20 minutes)
5. AI generates capability profile (30–60 seconds)
6. View capability profile (summary, core caps, hidden strengths, work style)
7. View 3–5 career pathway suggestions
8. Select a pathway and view full transition roadmap
9. Give feedback on accuracy (Capability Validation Score)
10. Create share link
11. Friend/colleague/mentor reviews profile and leaves validation
```

---

## Project Structure

```
youbility/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── generate-profile/   ← Core AI endpoint
│   │   │   ├── feedback/           ← Store user feedback
│   │   │   ├── share-links/        ← Create/read share links
│   │   │   └── mentor-feedback/    ← Public endpoint (no auth)
│   │   ├── dashboard/
│   │   ├── cv-upload/
│   │   ├── questionnaire/
│   │   ├── generating/
│   │   ├── profile/
│   │   ├── pathways/
│   │   ├── roadmap/
│   │   ├── feedback/
│   │   ├── share/
│   │   ├── settings/
│   │   └── p/[token]/              ← Public shared profile view
│   ├── lib/
│   │   ├── ai-service.ts           ← THE AI PROMPT LIVES HERE
│   │   ├── supabase-server.ts
│   │   └── supabase-browser.ts
│   ├── types/
│   │   └── index.ts                ← All TypeScript types
│   └── components/
│       ├── ui/                     ← Shared UI components
│       └── layout/                 ← Nav, layout wrappers
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql  ← DATABASE SCHEMA LIVES HERE
├── .env.local.example
├── package.json
└── README.md
```

---

## Developer Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

Copy the example file:

```bash
cp .env.local.example .env.local
```

Then fill in these values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GEMINI_API_KEY=your-key-here             # Optional — see mock data section
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **Project Settings → API** and copy your URL and anon key
3. Run the schema in the Supabase SQL editor:
   - Open `supabase/migrations/001_initial_schema.sql`
   - Paste the entire file into the Supabase SQL editor
   - Click **Run**
4. Enable email auth in **Authentication → Providers**

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Where the AI Prompt Lives

**`src/lib/ai-service.ts`** — this is the most important file in the project.

It contains:
- `SYSTEM_PROMPT` — the complete instructions given to the AI including philosophy, language rules, tone, and protected characteristic rules
- `buildUserPrompt()` — assembles the CV text and questionnaire answers into a structured prompt
- `generateCapabilityReport()` — the main exported function called by the API route
- `getMockReport()` — the high-quality demo teacher profile used as fallback

**To modify the AI behaviour, edit `SYSTEM_PROMPT` and `buildUserPrompt()` in this file.**

---

## How Mock Data Works

If `GEMINI_API_KEY` is not set in `.env.local`, the app automatically returns the mock teacher demo profile. This means:

- The full UI can be built, tested, and demoed without any API costs
- The mock data represents the "teacher wanting a career change" demo specified in the build requirements
- Pathways shown: Learning Designer, Customer Success Manager, Product Manager, Training Consultant, Operations Coordinator
- To test with real AI, simply add a `GEMINI_API_KEY` to `.env.local`

**To test the demo profile flow:**
1. Leave `GEMINI_API_KEY` unset
2. Create an account, upload any CV (or skip), complete questionnaire
3. The system returns the high-quality mock profile

---

## Career Discovery Assessment (YCDA)

`/assessment` → `/assessment/report`. A 20-30 minute, 50-question guided assessment (background, working style, strengths, interests, practical needs) that saves after every answer and resumes where the user left off.

- **Question bank and scoring metadata:** `src/lib/assessment/questions.ts`. Behaviour and example questions, with “not sure / not experienced” recorded as unknown, never as weakness.
- **Fixed scoring rules:** `src/lib/assessment/scoring.ts`. Six dimensions (analytical, creative, social, execution, leadership, adaptability). Written examples count 65%, self-report 35%. Match = 35% capabilities + 25% experience + 20% interests + 10% style + 10% constraints, with hard filters for excluded industries.
- **Career library:** `src/lib/assessment/careers.ts` and `careers-extra.ts`, `careers-creative.ts` and `careers-more.ts`, about 600 careers with capability needs, interests, style, retraining time and regulation. No salaries: pay only ever comes from live Adzuna data.
- **AI's role:** `src/lib/assessment/engine.ts`. It rates the evidence in examples and the CV, names capabilities, explains matches and writes 30/60/90-day plans adapted to the user's constraints. It never sets personality scores, salaries or demand.
- **Storage:** `user_items` (kind `assessment`), private under RLS, with a permanent delete control on the assessment page.
- **Test harness:** `npx tsx --require ./scripts/ai-eval/preload.cjs scripts/ai-eval/assessment.ts` (needs AI credits) and `npx tsx scripts/ai-eval/scoring-check.ts` (rules only, no AI).

It is a career discovery and capability assessment, not a validated psychometric test. Validate with real career changers and an occupational psychologist before making stronger claims.

### Quick assessment, shared answers and learning

- **Quick assessment:** `/assessment/quick`, about 10 minutes and tap-only. A condensed version of every test (16 type pairs, Big Five, 7 DISC groups, 18 Enneagram statements, Holland interests, values, style, strengths, practical needs) using the same questions and scoring.
- **One answer store:** `src/lib/assessment/answer-store.ts`. The full assessment, quick assessment and daily questions all write to the same answers, so nothing is asked twice; the full assessment skips anything already answered (`_known`). Early results appear from fewer answers and are labelled as early.
- **Always up to date:** `src/lib/assessment/live.ts` recalculates a saved report's personality, interests, style, values and those parts of each career score from the latest answers, with no AI call. Pathways re-score with AI only when a result actually changes (`assessmentFingerprint` in `digest.ts`).
- **Learning from what people do:** `src/lib/assessment/learning.ts`. Career signals (open, save, "not for me" with a reason, apply, interview, offer, made the move, happy or not) are stored per user in `user_items` (kind `career-signals`), and the tracker and outcomes page feed them too. Each person's own signals move careers for them straight away (±15 points, dismissed careers hidden, with undo).
- **Shared model:** `GET /api/cron/learn` (daily, `Authorization: Bearer <CRON_SECRET>`, needs `SUPABASE_SERVICE_ROLE_KEY`) pools everyone's signals and fits the six match weights to real outcomes (needs 40+ outcomes, shrunk towards the starting weights), and pools Big Five answers into Youbility's own averages (needs 100+ people). It saves averages only to `public.model_state` (migration `010_learning_model.sql`), which the app reads via `/api/model`. Without the table or enough data the starting values are used.
- **Anonymous usage data:** `src/lib/analytics.ts` → `POST /api/events` → `public.events` (migration `011_anonymous_events.sql`, service role only). Event name, short labels and coarse group labels (type, Holland code, DISC), a per-tab session id and country; never a user id, email, IP or typed text. People can switch it off in Settings. `public.event_daily` pools it (groups under 10 sessions left out). Use pooled figures only.
- **Up to three CVs:** `src/lib/cvs.ts`. `cv_uploads` keeps up to 3 rows per person (migration `012_multiple_cvs.sql` drops the one-per-person rule and caps it at 3); the main CV and the names people give them are in `user_items` (kind `cv-meta`). The AI reads the main CV first, then the others, labelled. Before the migration runs, uploading replaces the single CV as before.
- **Partner (affiliate) offers:** add partners in `src/lib/affiliates.ts` (`active: true` plus the tracking link). They show only where they match the person's career or skill gap (report careers, roadmaps, some tool results), are labelled as partner links and never affect matching. Clicks are counted anonymously (`affiliate_click`).
- **O*NET data:** `src/lib/assessment/career-onet.ts` gives about 300 careers a Holland code and work-style ratings from O*NET 30.2 (CC BY 4.0). Regenerate with `scripts/onet` (see its README).

## The AI "brain"

Every AI feature goes through the same layers, so improvements apply everywhere.

| Layer | What it does | Where |
|---|---|---|
| **Model tiers** | Fast model (`gemini-3.8-flash`) for most features; stronger model (`gemini-3.1-pro-preview`) for the capability analysis, CV, cover letter, CV review and 13 high-stakes tools. Automatic fallback to the fast chain on slowness, quota or retirement. | `src/lib/gemini-client.ts`, `GEMINI_MODEL`, `GEMINI_MODEL_PRO` |
| **Youbility Brain (memory)** | Facts learned from what each user types (achievements, goals, limits, values) plus a live digest of their STAR stories, applications, practice scores, check-ins and AI feedback. Injected into every prompt. Users see, pin, add, delete or switch it off at `/brain`. | `src/lib/brain.ts`, `/api/brain/learn`, `src/app/brain` |
| **Strict structured output** | A strict JSON Schema (one variant per section type) keeps answers valid, tight and fast. | `src/lib/ai/quality.ts` |
| **Quality rubric + examples** | A shared six-point quality bar and a short worked example per key tool. | `quality.ts`, `src/lib/tools/exemplars.ts` |
| **Automatic review** | Deterministic checks for clichés, figures that do not appear in the user's information (possible invention) and missing sections, then a focused rewrite pass when anything is found. | `lintResult` / `runTool` |
| **Grounding** | ESCO (official EU skills taxonomy, free, no key) for skill names and gaps; Adzuna live postings and salary distributions; user's country sets spelling, currency and local training routes. | `src/lib/grounding.ts`, `src/lib/live-jobs.ts` |
| **Feedback loop** | 👍/👎 with reasons on every tool result (stored as `user_items` kind `ai_feedback`). A user's complaints feed into their own future prompts. | `src/components/ai/FeedbackBar.tsx` |
| **Eval set** | 20 fictional people × any tools, scored by automatic checks and an AI judge using the same rubric. Run before and after every prompt change. | `npm run eval:ai`, `scripts/ai-eval/` |

Review feedback across all users in the Supabase SQL editor:

```sql
select data->>'tool' as tool, data->>'promptVersion' as version,
       count(*) filter (where (data->>'rating')::int > 0) as up,
       count(*) filter (where (data->>'rating')::int < 0) as down
from user_items where kind = 'ai_feedback'
group by 1, 2 order by down desc;
```

When you change prompts, bump `PROMPT_VERSION` in `src/lib/ai/quality.ts` and run `npm run eval:ai -- --personas=20`.

---

## Data Model

### users
Extends Supabase Auth. Stores name and email alongside the auth user ID.

### profiles
Stores answers from Section 1 of the questionnaire (role, experience, situation, location, working arrangements). These are the structured fields — the rest of the questionnaire is in `questionnaire_answers`.

### cv_uploads
Stores CV file metadata and extracted text. The `extracted_text` field is what gets sent to the AI. File lives in Supabase Storage (private bucket `cv-uploads`).

### questionnaire_answers
Key-value storage for all 28 questionnaire questions. Using `jsonb` for `answer_value` means arrays, numbers, and strings all fit in the same column. One row per question per user. Re-answering a question upserts the existing row.

### capability_reports
The full AI-generated output. Capabilities and strengths are stored as JSONB arrays. One report per user (replace on regeneration, or append with a new row if you want version history).

### career_pathways
Each of the 3–5 suggested pathways. Linked to a `capability_report`. The full roadmap object is stored as JSONB in `roadmap_json`.

### feedback
The five-question feedback form. One row per submission. Used to calculate the Capability Validation Score.

### share_links
Tokenised links with three visibility states: `private` (only owner), `shareable` (anyone with link, read-only), `mentor` (anyone with link can submit feedback). Token is a 32-character random hex string.

### mentor_feedback
Linked to a `share_link`. No auth required for insertion in V1. Owners can read their own mentor feedback via the share link relationship.

---

## Questionnaire

7 sections, 28 questions:

1. **Basic Career Context** — role, years, situation, location, arrangements
2. **Aspiration & Direction** — 5-year vision, curiosities, priorities
3. **Energy & Motivation** — energising activities, draining activities, proud moments
4. **Hobbies & Hidden Capabilities** — hobbies, side projects, self-education
5. **Work Style** — environment, collaboration, uncertainty, planning style
6. **Change & Upskilling** — openness to retraining, time available, salary flexibility, timeline
7. **Self-Perception** — strengths, overlooked capabilities, ideal future

**The questionnaire surfaces what CVs cannot. Sections 4 and 7 are where the most valuable hidden capability data comes from.**

---

## AI Output Structure

The `generateCapabilityReport()` function returns:

```typescript
{
  capabilitySummary: string              // 3–4 sentence overview
  coreCapabilities: [                    // 6 items
    { title, explanation, evidence }
  ]
  hiddenStrengths: [                     // 4 items
    { title, explanation }
  ]
  workStyleSummary: string
  cvUnderrepresentationSummary: string
  careerPathways: [                      // 5 pathways
    {
      title, matchReason, capabilityOverlap, missingSkills,
      difficulty, estimatedTransitionTime, firstStep,
      roadmap: {
        startingPoint, targetCareer, existingStrengths, skillGaps,
        suggestedLearning, portfolioEvidence, entryRoutes,
        jobSearchTerms, firstThreeActions,
        threeMonthPlan, sixMonthPlan, twelveMonthPlan
      }
    }
  ]
}
```

---

## Privacy and Trust

**Version 1 hard rules:**

- Do NOT collect demographic or protected characteristic data
- Do NOT ask for religion, ethnicity, health conditions, sexuality, disability, or political views
- Do NOT sell personal data (ever)
- Users must be able to delete their CV and account from Settings
- AI output is guidance — not a final judgement
- Do NOT allow employers to filter users by protected characteristics
- Do NOT use language that makes users feel scored, ranked, or rejected

**Language rules:**
- Use: "current overlap", "possible pathway", "capability gap", "suggested next step", "evidence from your experience"
- Avoid: "unsuitable", "low value candidate", "rejected", "personality score"

---

## Capability Validation Score (Internal Metric)

Calculated from feedback submissions:

| Metric | Source |
|--------|--------|
| Accuracy (high) | % of users rating accuracy 4 or 5 |
| Revealed something new | % selecting "Yes" |
| Would share | % selecting "Yes" or "Maybe" |

**Version 1 success = users feel understood, not job applications filed.**

---

## Shareable Reports

Users can create share links with three states:

- **Private** — only the owner can view
- **Shareable** — anyone with the link can view (read-only)
- **Mentor review** — anyone with the link can view AND submit feedback

Reviewers do not need an account in Version 1.

Shared content includes: capability summary, core capabilities, hidden strengths, selected pathway, roadmap summary.

---

## Future Roadmap (Not V1)

Do not build these into Version 1:
- Live job board API integrations
- Course purchase or referral monetisation
- LinkedIn import (requires OAuth, user consent workflow)
- Employer portal or employer-side filtering
- Progress tracking across time
- Career transition cohort data / workforce intelligence
- Government or employment service API integrations

---

## Deploy

### Vercel

1. Connect the GitHub repo at [vercel.com/new](https://vercel.com/new)
2. Leave **Build command** as `next build` (default)
3. Add these environment variables for **Production** and **Preview**:

| Variable | Required |
|----------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes — the **anon public** key (not service_role) |
| `NEXT_PUBLIC_APP_URL` | Yes — your Vercel URL (e.g. `https://your-app.vercel.app`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes — **service_role secret**, server-only |
| `GEMINI_API_KEY` | Optional — mock data used if missing |

4. In Supabase → Authentication → URL configuration, add:

`https://YOUR-VERCEL-URL/api/auth/callback`

Or deploy from CLI:

```bash
npm install -g vercel
vercel
```

### Self-hosted

```bash
npm run build
npm start
```

Requires Node.js 18+.

---

## Important Warning

**Do not turn this into a generic job board.**

The core value of Youbility is capability discovery and career transition mapping. The moment it becomes a job matching service or a recruiter tool, it loses its entire reason to exist.

The platform competes with self-reflection and career coaches — not with LinkedIn or Indeed. That is the correct moat. Protect it.

Every feature decision should be filtered through one question: *Does this help users understand what they are capable of becoming?* If not, it does not belong in this product.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| AI | Google Gemini |
| Deployment | Vercel |

---

*Built with Youbility v0.1.0*

### Sourced reference pay

`src/lib/assessment/career-pay-data.ts` holds real UK pay for about 500 careers, taken from the ONS Annual Survey of Hours and Earnings (Table 14.7a, 2025 revised, full-time, gross annual pay). Each career is linked by hand to the closest ASHE occupation, and the occupation name is always shown next to the figure. Nothing in it is AI-generated. Careers with no fair match (freelance and creator work) have no figure on purpose, and groups with very few employees are labelled "rough". Live Adzuna pay, when its keys are set, takes priority. The figures are UK-only and feed the assessment report, Discover, the match engine and the AI tools (Salary Reality, Income Keeper, Career Compare) through `referencePayFor` and `referencePayBlock` in `career-pay.ts`. To refresh them, download the new ASHE Table 14 workbook from the ONS and regenerate the data file.

### Quick start, job kits, training routes and profile sharing

- **3-minute quick start** (`/assessment/quick`): ten questions from the full assessment, scored by the same fixed rules, no AI. The answers carry over into the full assessment.
- **CV and cover letter for a job:** the Jobs page hands a posting to the CV Builder (`/cv-builder?fromJob=1`), which builds the CV and cover letter together. Any advert can also be pasted (`/cv-builder?jd=1`), so it works without Adzuna keys. Adzuna adverts are short previews, so the builder asks for the full text.
- **Jobs:** each posting shows typical UK pay when the advert has none, and falls back to a labelled keyword estimate of fit if the AI check is unavailable.
- **Ways to get qualified** (`src/lib/assessment/training-routes.ts`): apprenticeship, Skills Bootcamp, Access to HE, short course, portfolio and registration routes with official links. No prices or provider names are stored.
- **Share your results:** on the Portfolio page you can choose to publish capability scores, working style and top careers (never written answers or quotes).

### Lesser-known and hybrid careers

`src/lib/assessment/careers-hybrid.ts` adds about 60 roles that sit between disciplines and are easy to miss from your own job titles, for example Creative Systems Designer, AI Audio Engineer, Conversational Designer, Developer Advocate and Strategic Foresight Analyst. Each entry's "entry route" explains how to position yourself for it. The report flags them as "Lesser-known role". Newer roles have no official pay statistics, so their pay is the nearest official occupation, always labelled "rough guide"; where no fair proxy exists (for example generative audio design) no figure is shown.

### Business and organisation roles

`src/lib/assessment/careers-business.ts` adds about 90 roles that businesses need, from well-known (Management Accountant, Buyer, HR Business Partner) to lesser-known (Demand Planner, Customs Broker, Data Protection Officer, Business Continuity Manager, Process Automation Analyst). Pay follows the same rules: official ONS figure for the closest occupation, labelled "rough guide" for newer roles; Founder and Franchise Business Owner deliberately show no figure because earnings vary too much.

### Quick start: saving name and email

After the quick start, visitors can leave a name, email and optional current job, with an explicit consent tick. `POST /api/quick-start` validates it (honeypot and rate limit included) and stores only those details plus the top career titles, never the answers. It writes server-side to `public.quick_start_leads` using the service role (migration `009_quick_start_leads.sql`; RLS on, no browser access). Without that table or key, local development falls back to a git-ignored `.quick-start-leads.json`; in production it tells the user it couldn't save rather than pretending. The sign-up form pre-fills the name and email on the same device. No marketing emails are sent by this feature.
