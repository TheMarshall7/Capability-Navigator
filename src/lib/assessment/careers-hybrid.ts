// Fifth tranche: lesser-known and hybrid careers that sit between disciplines.
// These are the roles people often cannot see from their own job titles, such as a musician
// who also does audio engineering, web design and branding becoming a creative systems designer.
// Same row format as careers-extra.ts. Entry routes explain HOW TO POSITION yourself.
// No salaries here: reference pay lives in career-pay-data.ts and is always labelled as the
// closest official occupation, because newer hybrid roles have no official pay statistics.
// Starting hypotheses, to be refined with real outcomes.

import type { CareerRow } from './careers-extra'

export const HYBRID_ROWS: CareerRow[] = [
  // Creative systems, design and brand
  ['Creative Systems Designer', 'Design', '85 90 70 80 55 80', 'create build analyse', '0.2 0.6 0.6 0.8', [3, 12], 'high', false, 'Position yourself as the person who builds repeatable systems behind creative work: design systems, brand systems, templates and workflows. Show two or three projects where you made a process others could reuse.', 'Design Systems Lead, Creative Infrastructure Designer, Brand Systems Designer'],
  ['Design Systems Designer', 'Design', '80 85 65 85 50 70', 'create build organise', '0.4 0.2 0.5 0.4', [4, 12], 'high', false, 'Learn Figma components, tokens and documentation, then build a small public design system and document how it is used.', 'Design Ops Specialist'],
  ['Brand Strategist', 'Marketing', '80 85 80 75 60 75', 'create analyse lead', '0.5 0.4 0.7 0.7', [4, 12], 'high', false, 'Show how you turned a vague identity into a clear position: research, naming, voice and a visual system. Build two case studies with before and after.'],
  ['Sonic Branding Specialist', 'Marketing', '70 95 70 75 50 70', 'create analyse', '0.2 0.6 0.4 0.7', [3, 12], 'some', false, 'Combine your sound and brand skills: audio logos, brand sound guidelines and sound for apps. Build a portfolio of brand sound projects.', 'Audio Branding Designer, Sound Identity Designer'],
  ['Creative Strategist', 'Marketing', '80 85 80 80 65 75', 'create analyse lead', '0.6 0.3 0.7 0.7', [4, 12], 'high', false, 'Frame your work as insight into what an audience will respond to, then shaping the idea. Case studies with results matter more than titles.'],
  ['Cultural Strategist', 'Marketing', '85 80 85 70 55 70', 'analyse create', '0.4 0.4 0.9 0.6', [6, 18], 'high', false, 'Show you can read trends in music, media and communities and turn them into brand advice. A writing sample or trend report is the proof.', 'Trends Strategist'],
  ['Trend Forecaster', 'Fashion and textiles', '85 80 70 75 40 65', 'analyse create', '0.2 0.5 0.8 0.6', [6, 18], 'high', false, 'Publish regular trend notes in your niche and build a track record of calls that proved right.'],
  ['Creative Operations Manager', 'Operations', '70 60 85 90 75 70', 'organise lead create', '0.7 0 0.2 0.6', [4, 12], 'some', false, 'Move from running creative work to running the system around it: workflows, tools, scheduling and budgets for creative teams.', 'Studio Operations Lead, Creative Ops'],
  ['Creative Producer', 'Creative', '65 80 85 90 75 80', 'organise lead create', '0.8 0.2 0 0.8', [4, 12], 'some', false, 'Show projects you brought from idea to delivery with budget, people and deadline. Fit for people who both create and organise.'],
  ['Brand Experience Manager', 'Marketing', '65 80 85 85 70 80', 'create organise lead', '0.7 0.3 -0.2 0.8', [4, 12], 'low', false, 'Event, retail and live experience work where brand becomes something people walk into. Show experiential projects with real attendance or sales.'],

  // Creative technology, audio and AI
  ['AI Audio Engineer', 'Technology', '90 85 55 80 40 85', 'build create analyse', '-0.1 0.6 0.7 0.9', [6, 18], 'high', false, 'Combine audio production with practical machine learning: voice cloning, source separation, generative music, audio tools. Build and publish two working tools or demos.', 'Machine Learning Audio Engineer, Audio ML Engineer'],
  ['Generative Audio Designer', 'Technology', '80 95 55 75 35 85', 'create build', '-0.2 0.7 0.6 0.9', [4, 12], 'high', false, 'Design sound that is created by models or systems, not recorded: game worlds, apps, installations. Publish demos that show how you direct the system.'],
  ['Audio Programmer', 'Technology', '92 75 45 80 40 70', 'build analyse create', '-0.3 0.2 0.8 0.5', [9, 24], 'high', false, 'Learn C++ or Python for audio (JUCE, Max, Pure Data, Web Audio) and ship plugins or tools. Your musical ear is the advantage.', 'DSP Developer'],
  ['Spatial Audio Designer', 'Media', '75 90 55 75 35 75', 'create build', '-0.1 0.5 0.4 0.7', [3, 12], 'some', false, 'Learn immersive formats (Dolby Atmos, ambisonics, game engines) and make a short immersive demo reel.', 'Immersive Audio Designer'],
  ['Interactive Audio Designer', 'Creative', '80 90 55 80 40 75', 'create build', '0.2 0.5 0.4 0.7', [4, 12], 'high', false, 'Learn Wwise or FMOD and a game engine, and build a playable audio demo to show adaptive sound.', 'Game Audio Designer'],
  ['Sound UX Designer', 'Design', '80 90 65 75 40 70', 'create build analyse', '0.3 0.4 0.5 0.6', [3, 9], 'high', false, 'Design how products sound: notifications, voice, feedback sounds. Show a short case study of a sound system for an app or device.'],
  ['Conversational Designer', 'Technology', '80 80 85 75 45 70', 'create analyse help', '0.4 0.3 0.6 0.6', [3, 9], 'high', false, 'Design chat and voice experiences: flows, tone and error recovery. Build a few working bots and write about how you improved them.', 'Voice UI Designer, Chatbot Designer'],
  ['AI Interaction Designer', 'Technology', '85 85 75 75 40 80', 'create build analyse', '0.3 0.5 0.7 0.8', [3, 9], 'high', false, 'Design how people work with AI: prompts, controls, feedback and trust. Publish case studies of tools or flows you shaped.', 'Prompt Designer, AI Product Designer'],
  ['AI Workflow Consultant', 'Consulting', '85 70 80 85 55 85', 'analyse build help', '0.2 0.7 0.5 0.8', [2, 8], 'high', false, 'Help small teams do real work with AI and automation. Document three before-and-after workflows with time saved.', 'Automation Consultant'],
  ['No-Code Developer', 'Technology', '75 65 55 80 25 80', 'build create', '-0.2 0.5 0.3 0.8', [2, 6], 'high', false, 'Learn tools like Webflow, Airtable, Zapier and Make, and ship real client or personal apps.', 'Low-Code Developer'],
  ['Creative Coder', 'Creative', '85 90 50 70 30 80', 'create build', '-0.4 0.8 0.6 0.8', [6, 18], 'high', false, 'Make visuals, sound and interactive work in code (p5.js, TouchDesigner, three.js) and publish a portfolio.'],
  ['Technical Artist', 'Creative', '85 85 55 80 35 70', 'create build', '0.2 0.2 0.5 0.5', [9, 24], 'some', false, 'Bridge art and engineering in games and film: shaders, pipelines and tools. A portfolio with working effects and tool demos opens doors.'],
  ['Design Technologist', 'Design', '88 80 60 75 35 75', 'build create', '0.2 0.4 0.5 0.7', [6, 15], 'high', false, 'Prototype ideas in code that designers can only sketch. Show interactive prototypes you built.', 'Prototyper'],
  ['Immersive Experience Designer', 'Creative', '80 90 70 80 50 80', 'create build', '0.5 0.4 0.5 0.9', [6, 18], 'low', false, 'Design installations, VR, AR and live spaces. Build a small interactive piece and show how people used it.', 'XR Designer'],
  ['AR VR Developer', 'Technology', '90 80 50 75 35 80', 'build create', '0 0.3 0.6 0.8', [9, 24], 'some', false, 'Learn Unity or Unreal and publish an AR or VR demo.', 'XR Developer'],
  ['Generative Artist', 'Visual arts', '75 95 50 70 25 75', 'create build', '-0.7 0.9 0.6 0.7', [6, 24], 'high', false, 'Make work with code and models and sell or exhibit it. Build a visible body of work.'],
  ['Interactive Installation Designer', 'Creative', '80 95 70 80 50 80', 'create build', '0.4 0.5 0.4 0.8', [6, 18], 'low', false, 'Design physical-digital pieces for museums, brands and festivals. Build one working installation or collaborate on one.'],
  ['Live Visual Artist', 'Creative', '70 95 60 75 30 85', 'create build', '0 0.8 0 1', [3, 12], 'low', false, 'Perform visuals for music and events using real-time tools. Play small venues and record sets.', 'VJ'],
  ['Event Technologist', 'Events', '78 70 70 85 50 80', 'build organise', '0.6 0.2 -0.3 0.9', [3, 12], 'low', false, 'Run the technology behind events: sound, visuals, streaming and ticketing. Show events you delivered.'],

  // Content, language and learning
  ['UX Writer', 'Technology', '75 85 70 80 30 65', 'create analyse', '0.2 0.2 0.5 0.4', [3, 9], 'high', false, 'Learn product writing and show before and after rewrites of real interfaces.', 'Microcopy Writer'],
  ['Content Designer', 'Technology', '78 85 75 80 40 65', 'create analyse organise', '0.4 0.1 0.5 0.4', [4, 12], 'high', false, 'Structure and write content so products are easier to use. Case studies with measured improvements.'],
  ['Narrative Designer', 'Creative', '70 95 70 75 35 70', 'create', '0.3 0.5 0.6 0.6', [6, 18], 'high', false, 'Write interactive stories and game dialogue. A playable narrative sample is essential.', 'Game Writer'],
  ['Information Architect', 'Technology', '88 70 65 85 40 55', 'analyse organise build', '0.2 -0.1 0.8 0.3', [6, 15], 'high', false, 'Organise complex information so people can find things. Show a site map, taxonomy and testing results.'],
  ['Knowledge Manager', 'Operations', '80 55 75 85 50 55', 'organise analyse help', '0.4 -0.1 0.6 0.3', [3, 9], 'high', false, 'Show you can turn scattered know-how into a system others use: wikis, templates and training.'],
  ['Learning Experience Designer', 'Education technology', '80 85 85 80 50 70', 'create help organise', '0.5 0.3 0.4 0.5', [3, 9], 'high', false, 'Combine teaching and design to build courses that work. Publish a short course with learner feedback.', 'LX Designer'],
  ['Education Technology Specialist', 'Education technology', '80 60 85 80 50 70', 'help build analyse', '0.5 0.1 0.2 0.6', [3, 9], 'some', false, 'Help schools and companies choose and use learning tools. Show training you delivered.'],
  ['Customer Education Manager', 'Technology', '70 70 90 80 60 70', 'help create organise', '0.6 0.2 0.2 0.6', [3, 9], 'high', false, 'Teach customers to get value from a product. Build tutorials, webinars and academies with completion numbers.'],
  ['Developer Advocate', 'Technology', '85 75 90 70 50 80', 'help create build', '0.4 0.6 0.5 0.8', [6, 18], 'high', false, 'Teach developers through talks, tutorials and sample apps. A public body of teaching content is the proof.', 'Developer Relations, DevRel'],
  ['Podcast Network Manager', 'Media', '65 75 85 90 75 80', 'organise create lead', '0.7 0.3 0.1 0.8', [3, 9], 'high', false, 'Run a slate of shows: schedules, hosts, sponsorship and growth. Show audience and revenue growth.'],
  ['Music Supervisor', 'Media', '65 85 80 85 55 80', 'create organise', '0.5 0.4 0.2 0.8', [6, 24], 'some', false, 'Match music to film, TV and games and clear the rights. Start assisting a supervisor and build a rights knowledge.', 'Sync Producer'],
  ['Sync Licensing Manager', 'Music', '70 65 80 85 55 75', 'organise lead', '0.5 0.2 0.1 0.8', [3, 12], 'high', false, 'Place music for screen and ads. Learn rights and contracts and build relationships with supervisors.'],
  ['Music Data Analyst', 'Music', '90 55 55 80 35 60', 'analyse', '0 0 0.7 0.4', [4, 12], 'high', false, 'Combine music knowledge with data: streaming, royalties and audience analysis. Publish an analysis of a real dataset.'],
  ['Rights and Royalties Analyst', 'Music', '85 35 60 85 35 55', 'analyse organise', '0.1 -0.4 0.3 0.3', [3, 9], 'high', false, 'Learn how royalties flow and audit them for artists and labels. A course in music business plus attention to detail.'],
  ['Audio Post Production Supervisor', 'Film and TV', '70 75 75 90 70 75', 'organise lead create', '0.7 0.1 -0.2 0.7', [9, 24], 'low', false, 'Run audio post for film, TV and ads: schedules, mixes and clients. Build from audio editing into coordination.'],
  ['Foley Artist', 'Film and TV', '40 85 50 75 25 65', 'create build', '0.1 0.5 -0.7 0.4', [6, 24], 'low', false, 'Assist in a foley stage and build a showreel of performed sound.'],
  ['Dialogue Editor', 'Film and TV', '70 70 55 90 25 55', 'create organise', '-0.4 0 0 0.2', [6, 18], 'some', false, 'Clean and edit speech for film and TV. Learn post workflows and build a reel.'],

  // Data, operations and revenue with a human side
  ['Customer Insights Analyst', 'Marketing', '90 60 70 75 40 65', 'analyse help', '0.4 0.1 0.6 0.5', [4, 12], 'high', false, 'Turn research and data into what customers actually want. Show an insight report that changed a decision.'],
  ['Strategic Foresight Analyst', 'Consulting', '90 75 70 70 45 60', 'analyse create', '0.3 0.4 0.9 0.5', [6, 18], 'high', false, 'Scan trends and build scenarios for organisations. Publish a foresight report on a topic you know.', 'Futures Researcher'],
  ['Innovation Consultant', 'Consulting', '80 85 85 80 65 85', 'create lead analyse', '0.6 0.4 0.6 0.9', [6, 18], 'some', false, 'Run workshops and prototypes that help firms try new things. Case studies with outcomes.'],
  ['Revenue Operations Analyst', 'Sales', '85 40 65 85 40 65', 'analyse organise', '0.4 -0.2 0.4 0.5', [4, 9], 'high', false, 'Learn CRM data, funnels and forecasting, then show a dashboard that improved sales decisions.'],
  ['Marketing Operations Manager', 'Marketing', '80 50 70 90 60 70', 'organise analyse build', '0.5 -0.1 0.3 0.5', [4, 12], 'high', false, 'Run the systems that marketing runs on: automation, data and reporting. Show tools you set up.'],
  ['Marketing Automation Specialist', 'Marketing', '80 55 55 85 35 70', 'build organise analyse', '0.1 0.1 0.2 0.5', [2, 6], 'high', false, 'Learn HubSpot, Mailchimp or similar and build real sequences with results.'],
  ['Product Operations Manager', 'Technology', '80 50 80 90 65 75', 'organise analyse lead', '0.6 0 0.4 0.6', [4, 12], 'high', false, 'Run the processes and feedback loops that help product teams ship. Process improvement experience transfers well.'],
  ['Implementation Consultant', 'Technology', '75 50 85 85 55 70', 'help organise build', '0.5 0 -0.1 0.6', [2, 8], 'some', false, 'Set up software for customers and train them. Strong in people who explain well and organise.', 'Onboarding Consultant'],
  ['AI Training Specialist', 'Technology', '80 70 65 85 35 65', 'analyse create', '0 0.4 0.5 0.4', [1, 6], 'high', false, 'Write, rate and refine data that trains AI systems. Domain expertise (music, law, writing, medicine) is highly valued.', 'AI Data Specialist'],
  ['AI Governance Analyst', 'Compliance', '85 50 70 80 50 60', 'analyse organise', '0.4 -0.3 0.7 0.4', [6, 18], 'high', false, 'Help organisations use AI responsibly: policies, risk checks and documentation. Compliance, legal or ethics backgrounds transfer.', 'Responsible AI Analyst'],
  ['Trust and Safety Analyst', 'Technology', '80 40 80 80 40 70', 'analyse help', '0.5 -0.2 0 0.6', [2, 6], 'high', false, 'Review risky content and behaviour for online platforms. Good judgement and resilience matter.'],
  ['Technical Recruiter', 'Human resources', '65 50 90 80 55 85', 'help lead', '0.6 0.3 0 0.8', [2, 6], 'high', false, 'Recruit for tech and creative roles. A background in the field helps you speak credibly to candidates.'],
  ['Sustainability Reporting Analyst', 'Environment', '85 45 65 80 40 60', 'analyse organise', '0.3 -0.2 0.5 0.4', [4, 12], 'high', false, 'Learn reporting standards and carbon accounting, then build a report for a real or sample organisation.', 'ESG Analyst'],
  ['Fractional Operations Lead', 'Self-employed', '80 60 85 90 85 85', 'lead organise help', '0 0.8 0.4 0.8', [3, 9], 'high', false, 'Offer part-time senior operations help to small firms. Needs real management experience and a few strong references.', 'Fractional COO'],
  ['Digital Experience Producer', 'Creative', '70 80 80 90 70 80', 'organise create lead', '0.7 0.3 0.1 0.8', [4, 12], 'high', false, 'Produce digital launches, sites and campaigns from idea to delivery. Show projects with budget, people and results.'],
  ['Growth Designer', 'Marketing', '85 80 65 80 40 80', 'create analyse build', '0.4 0.4 0.4 0.8', [4, 12], 'high', false, 'Design pages, emails and flows and test what converts. Case studies with measured lifts.'],
  ['Brand Experience Strategist', 'Marketing', '80 85 80 80 55 75', 'create analyse lead', '0.6 0.3 0.5 0.7', [6, 18], 'some', false, 'Plan how a brand is felt across touchpoints. Show an integrated plan with research and outcomes.'],
]

/** Titles to flag in reports as "lesser-known roles" worth a second look. */
export const HYBRID_TITLES = new Set(HYBRID_ROWS.map(r => r[0]))
