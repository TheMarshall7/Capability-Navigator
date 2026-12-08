# Youbility competitive backlog

A living list. Every new finding (Reddit, review, interview) is logged in the
`competitive_intel` table (migration 007) and mapped to one of the items below.
Build what is **seen repeatedly**, not what one person said.

Status key: ✅ built · 🟡 partly built · ⬜ not built

## Where Youbility stands today (8 Dec 2026)

### A. Trust and experience (where Apt is weak)

| # | Opportunity | Status | What exists / what's missing |
|---|---|---|---|
| 1 | No hidden pricing | ⬜ | No pricing page. Need a visible price (or "free") before the assessment starts. |
| 2 | Evidence behind every recommendation | ✅ | Every pathway shows 4-6 evidence lines (“You did X → role needs Y”) from the user’s own CV, answers and memory, with a “Not right?” correction. |
| 3 | Edit profile → recommendations update | ✅ | Editing memory, profile or CV marks the match report stale; pathways re-score and re-rank automatically (`/api/match`). |
| 4 | AI that remembers you | ✅ | Youbility Brain: learned facts + stories, applications, practice and check-ins in every prompt; editable at `/brain`. |
| 5 | Explain how matches were calculated | ✅ | “How we got X%”: four weighted parts with reasons, and the formula shown. |

### B. Career discovery

| # | Opportunity | Status | What exists / what's missing |
|---|---|---|---|
| 6 | Unexpected Career Discovery Engine | ✅ | `/discover`: matches what you did (not titles) to 8 occupations across industries, at least 4 surprises, each checked against ESCO. |
| 7 | Hidden Capability Finder | ✅ | Hidden strengths in the report, Achievement Miner, Hobby Translator, Energy Audit. |
| 8 | Match by responsibilities, not titles | ✅ | Discovery works purely from responsibilities; results link to job search by suggested search terms. |
| 9 | Experience Translator | ✅ | Hobby Translator, Credential Bridge, Achievement Miner, LinkedIn Makeover. |
| 10 | Explainable matching | ✅ | Same as 2 and 5; also re-checked whenever information changes. |

### C. Transition

| # | Opportunity | Status | What exists / what's missing |
|---|---|---|---|
| 11 | Transition Distance Score | ✅ | Distance score per pathway: skills gap, months to job-ready, retraining cost and pay change, formula shown. |
| 12 | Qualification Gap Checker | ✅ | Credential Bridge (live postings and ESCO). |
| 13 | Salary Preservation Calculator | ✅ | Income Keeper tool: pathways vs your pay floor, income-safe routes, month-by-month money plan. |
| 14 | 30/60/90-day roadmap | ✅ | Roadmap, 30-day Sprints, 90-day plans in tools. |
| 15 | Simulation and scenario comparison | ✅ | Career Compare tool: 2-3 careers side by side, a simulated week in each, fallback plans, recommendation. |

### D. Credibility

| # | Opportunity | Status | What exists / what's missing |
|---|---|---|---|
| 16 | Employer Language Translator | ✅ | Job Tailor, JD Decoder, CV Builder, LinkedIn Makeover. |
| 17 | Evidence-based capability profile | ✅ | Each profile capability shows Claimed → Shown → Proven → Endorsed, from stories, practice scores, badges and endorsements. |
| 18 | Portfolio builder | ✅ | `/portfolio` and public `/u/[slug]`. |
| 19 | Colleague and manager endorsements | ✅ | Private endorsement links (`/endorse/<token>`), no account needed. **Needs migration 008 applied.** |
| 20 | Employer readiness assessment | ✅ | Job-ready score per pathway from real activity: match, stories, tailored CV, practice, interview, proof, applications. |

### E. Usefulness

| # | Opportunity | Status | What exists / what's missing |
|---|---|---|---|
| 21 | Country-specific salary | ✅ | Country preference and Adzuna salary distribution (needs Adzuna keys). |
| 22 | Live labour market | ✅ | Market pulse per pathway: ESCO core skills now; live demand, pay trend and most-requested skills once Adzuna keys are added. |
| 23 | Personalised learning | ✅ | Course Finder, Skill Sprints, Learning Journal. |
| 24 | Networking and outreach | ✅ | Outreach Writer, Pitch Builder, Networking Tracker, Mentors. |
| 25 | Progress tracker | ✅ | Momentum, Application Tracker, check-ins, nudges. |

**Totals (8 Dec 2026, after Phase 1):** 24 built, 0 partly built, 1 not built (#1 pricing, deferred by choice).

## Phase 1 (done 8 Dec 2026, except pricing)

Most of the gaps are the same missing piece: **explainable, evidence-backed matching.**

1. **Transparent pricing (#1).** A pricing page and a "Free, no card needed" line on the assessment start.
2. **Evidence on every pathway (#2, #5, #10).** Each pathway shows 3–5 lines of "you did X → this role needs Y", how the overlap % was worked out, and a "this is wrong" control.
3. **Live re-ranking (#3).** Editing a fact in `/brain` or the profile re-scores pathways in seconds, without re-running the full analysis.
4. **Transition Distance Score (#11).** One number per pathway combining skills gap, likely retraining time and cost, and expected pay change, with each part shown.
5. **Unexpected Discovery (#6).** Responsibility-based matching against ESCO occupations to surface 3 careers the user didn't list.

## Research to do before Phase 2

The 10 research areas (assessment frustration, age, transferable skills, AI-coach complaints, rejection, pay cuts, retraining costs, coaching, burnout, competitor reviews): log each finding in `competitive_intel` with frequency and severity. Then re-rank this list using the `competitive_intel_summary` view.

> The Reddit links in the original research note didn't come through (only the titles did). Add the URLs to `evidence_url` when you log them.
