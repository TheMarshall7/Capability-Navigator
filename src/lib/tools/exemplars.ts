// Short "what excellent looks like" excerpts. Each shows the standard expected,
// for a made-up person, so the model copies the quality and not the content.

const GENERIC = `EXAMPLE OF THE STANDARD (fictional person, do NOT reuse these details):
Weak: {"type":"list","items":["Improve communication","Network more"]}
Strong: {"type":"list","style":"check","items":["Rewrite your 3 strongest CV bullets to open with the result (e.g. 'Cut rota gaps by [number]%…'), 20 minutes, because recruiters skim the first 6 words","Message 2 Learning Designers at NHS trusts this week asking for a 15-minute call about how they moved in from teaching"]}`

const BY_SLUG: Record<string, string> = {
  'credential-bridge': `EXAMPLE OF THE STANDARD (fictional, do NOT reuse details):
{"type":"cards","title":"Your equivalent evidence","cards":[{"title":"CIPD Level 5 → 6 years running HR for a 40-person site","body":"You handled grievances, rotas and two restructures end to end. That is the practical core the CIPD certifies; say so plainly and name the outcomes.","tag":"Strong substitute"}]}
{"type":"copy","title":"Interview answer: 'Do you have X?'","text":"Not the certificate, no. What I do have is six years doing the job it trains you for: I ran HR for a 40-person site, including two restructures with no tribunal claims. I'm happy to start the Level 5 alongside the role if that matters to the team."}`,

  'star-story': `EXAMPLE OF THE STANDARD (fictional, do NOT reuse details):
{"type":"story","situation":"Our warehouse missed same-day dispatch on about [number]% of orders during the Christmas peak.","task":"As shift lead I had to get dispatch back on time without extra staff.","action":"I mapped where parcels waited, moved packing next to the busiest aisles and set up a 10-minute huddle at each shift change so problems surfaced early.","result":"Same-day dispatch recovered within two weeks and stayed there for the rest of peak.","capability":"Process improvement"}`,

  'achievement-miner': `EXAMPLE OF THE STANDARD (fictional, do NOT reuse details):
{"type":"beforeAfter","pairs":[{"before":"Responsible for the rota","after":"Built and ran the weekly rota for 22 carers, covering every shift through two winters of staff shortages","why":"Shows scale, pressure and reliability instead of a duty"}]}`,

  'linkedin-makeover': `EXAMPLE OF THE STANDARD (fictional, do NOT reuse details):
{"type":"copy","title":"Headline","text":"Former secondary teacher → Learning Designer | Turning complex topics into courses people finish | Articulate Storyline, Moodle"}
Notice: target role first, a concrete value claim, real tools. No "passionate".`,

  'pitch-builder': `EXAMPLE OF THE STANDARD (fictional, do NOT reuse details):
{"type":"copy","title":"30-second pitch","text":"I spent eight years as a paramedic, which means I make good decisions fast with incomplete information. I'm moving into operations because I've seen how much a well-run process saves people under pressure. Last year I redesigned our station's kit checks and cut them from 40 minutes to 15. I'd love to bring that to a logistics team."}`,

  'job-tailor': `EXAMPLE OF THE STANDARD (fictional, do NOT reuse details):
{"type":"compare","title":"Requirement match","columns":["Your evidence","Match"],"rows":[{"label":"Stakeholder management","values":["Ran monthly reviews with 3 head teachers and the trust board","Strong"]},{"label":"SQL","values":["Not in your CV. Mention the Excel reporting and say you are learning SQL","Gap"]}]}`,

  'negotiation-coach': `EXAMPLE OF THE STANDARD (fictional, do NOT reuse details):
{"type":"copy","title":"What to say","text":"Thank you, I'm excited about the role and want to make this work. Based on the responsibilities and what similar roles in Leeds are advertising, I was hoping for £40,000. Is there flexibility to get closer to that?"}
Notice: grateful, anchored to evidence, ends with a question, no apology.`,

  'salary-reality': `EXAMPLE OF THE STANDARD (fictional, do NOT reuse details):
{"type":"meter","title":"Where offers usually land","bars":[{"label":"Entry (career changer)","value":35,"note":"£30-34k, based on live postings"},{"label":"Typical","value":60,"note":"£36-40k"}]}
Always say whether a figure comes from the live data provided or is an estimate.`,

  'gap-explainer': `EXAMPLE OF THE STANDARD (fictional, do NOT reuse details):
{"type":"copy","title":"CV line","text":"2021–2023: Full-time carer for a family member. Managed medication schedules, NHS appointments and a household budget; completed Google Data Analytics certificate (2023)."}
Notice: factual, unapologetic, shows skills kept sharp.`,
}

export function exemplarFor(slug: string): string {
  return BY_SLUG[slug] || GENERIC
}
