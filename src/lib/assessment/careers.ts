// Curated career library for the Career Discovery Assessment.
// Each career has the capability profile it needs (6 dimensions, 0-100), the
// interests it satisfies, its working style, how long a career changer with
// transferable experience typically needs, and whether it is regulated.
// No salaries here on purpose: pay comes from live data, never from guesses.
// Starting hypotheses, to be refined with real outcomes.

import type { Dim, Interest, StyleAxis } from './questions'
import { EXTRA_ROWS } from './careers-extra'
import { CREATIVE_ROWS } from './careers-creative'
import { MORE_ROWS } from './careers-more'
import { HYBRID_ROWS } from './careers-hybrid'
import { BUSINESS_ROWS } from './careers-business'
import { ONET_CAREERS } from './career-onet'

export interface Career {
  id: string
  title: string
  alt: string[]
  industry: string
  needs: Record<Dim, number>
  interests: Interest[]
  style: Record<StyleAxis, number>
  /** typical months to job-ready for a career changer with some transferable experience */
  months: [number, number]
  remote: 'high' | 'some' | 'low'
  /** licence or formal qualification legally/practically required */
  regulated: boolean
  entry: string
  /** our own interest tags, kept when O*NET's interest code replaces them */
  ownInterests?: Interest[]
  /** matched O*NET occupation, with work-style demand 0-100 for outgoing, open to ideas, organised, people-focused, steady under pressure */
  onet?: { soc: string; workStyles?: number[] }
}

const DIMS: Dim[] = ['an', 'cr', 'so', 'ex', 'le', 'ad']
const AXES: StyleAxis[] = ['team', 'flexible', 'abstract', 'change']

// c(title, industry, "an cr so ex le ad", "interests", "team flex abstract change", [min,max] months, remote, regulated, entry, alt titles)
function c(title: string, industry: string, needs: string, interests: string, style: string, months: [number, number], remote: Career['remote'], regulated: boolean, entry: string, alt = ''): Career {
  const n = needs.split(' ').map(Number)
  const st = style.split(' ').map(Number)
  return {
    id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    title, industry, alt: alt ? alt.split(',').map(s => s.trim()) : [],
    needs: Object.fromEntries(DIMS.map((d, i) => [d, n[i]])) as Record<Dim, number>,
    interests: interests.split(' ') as Interest[],
    style: Object.fromEntries(AXES.map((a, i) => [a, st[i]])) as Record<StyleAxis, number>,
    months, remote, regulated, entry,
  }
}

export const CAREERS: Career[] = [
  // Operations, project and business support
  c('Operations Coordinator', 'Operations', '60 35 60 85 55 65', 'organise help', '0.5 -0.3 -0.4 0.3', [2, 5], 'some', false, 'Apply for coordinator roles; highlight scheduling, stock and people you managed.', 'Operations Assistant, Ops Coordinator'),
  c('Operations Manager', 'Operations', '70 40 65 85 80 70', 'organise lead', '0.5 -0.2 -0.2 0.4', [4, 12], 'some', false, 'Step up from supervisor or coordinator; a short operations or Lean course helps.'),
  c('Project Coordinator', 'Project management', '60 40 65 85 50 60', 'organise', '0.5 -0.5 -0.1 0.3', [2, 6], 'high', false, 'Learn a project tool (Asana, Jira, Monday) and a basics course such as Google Project Management.', 'Project Administrator, PMO Assistant'),
  c('Project Manager', 'Project management', '70 45 70 90 80 70', 'organise lead', '0.6 -0.4 0 0.4', [6, 18], 'high', false, 'Coordinator first, or an entry certificate (CAPM, PRINCE2 Foundation) with evidence of projects you led.'),
  c('Event Manager', 'Events', '50 70 80 90 70 85', 'organise create help', '0.7 0.4 -0.4 0.9', [3, 9], 'low', false, 'Volunteer or assist on events; build a portfolio of events you ran, with numbers.', 'Events Coordinator, Event Planner'),
  c('Executive Assistant', 'Business support', '55 35 75 90 45 70', 'organise help', '0.5 -0.2 -0.3 0.5', [2, 6], 'some', false, 'Lead with diary, travel and stakeholder management; advanced Excel/Outlook helps.', 'PA, Personal Assistant'),
  c('Office Manager', 'Business support', '55 35 70 85 65 65', 'organise help', '0.5 -0.3 -0.5 0.3', [2, 6], 'low', false, 'Show budgets, suppliers and teams you have looked after.'),
  c('Supply Chain Analyst', 'Logistics', '85 40 50 75 45 60', 'analyse organise', '0.2 -0.4 0.3 0.3', [4, 12], 'high', false, 'Advanced Excel, then SQL or Power BI; a CIPS or APICS intro certificate helps.'),
  c('Logistics Coordinator', 'Logistics', '60 30 60 85 50 70', 'organise', '0.4 -0.3 -0.5 0.6', [2, 6], 'some', false, 'Highlight scheduling, deliveries and stock control experience.', 'Transport Planner, Shipping Coordinator'),
  c('Procurement Officer', 'Business support', '70 35 70 75 55 55', 'analyse organise lead', '0.3 -0.5 0 0.2', [4, 10], 'some', false, 'Show supplier negotiation and budget experience; CIPS Level 2-4 is valued.', 'Buyer, Purchasing Officer'),
  c('Business Analyst', 'Business and technology', '85 55 70 70 50 65', 'analyse organise', '0.5 -0.1 0.5 0.4', [6, 12], 'high', false, 'Learn process mapping and requirements writing; an internal move or BCS Foundation certificate helps.'),
  c('Process Improvement Specialist', 'Operations', '80 60 65 80 60 70', 'analyse build organise', '0.5 -0.2 0.2 0.5', [4, 12], 'some', false, 'Lean Six Sigma Yellow/Green Belt plus examples of processes you improved.', 'Continuous Improvement Analyst'),
  c('Facilities Coordinator', 'Property', '55 30 60 80 50 65', 'organise build', '0.4 -0.3 -0.7 0.4', [2, 6], 'low', false, 'Show maintenance, health and safety and supplier coordination; IOSH Managing Safely helps.'),
  c('Health and Safety Advisor', 'Compliance', '70 30 65 75 60 55', 'help analyse', '0.3 -0.6 -0.3 0.2', [6, 12], 'some', true, 'NEBOSH General Certificate (or local equivalent) is usually required.'),
  c('Compliance Officer', 'Compliance', '80 30 60 80 50 50', 'analyse organise', '0.1 -0.8 0.3 0', [6, 12], 'high', false, 'Highlight audits, procedures and record keeping; an ICA or sector certificate helps.', 'Compliance Analyst, Risk Analyst'),
  c('Quality Assurance Officer', 'Manufacturing', '75 35 50 85 45 50', 'analyse organise build', '0.1 -0.8 -0.2 0', [3, 9], 'low', false, 'Show audits and checks; an ISO 9001 internal auditor course helps.'),

  // People, HR, learning
  c('HR Advisor', 'Human resources', '60 35 85 70 60 60', 'help organise', '0.6 -0.3 0 0.3', [4, 12], 'some', false, 'Lead with hiring, onboarding and difficult conversations; CIPD Level 3/5 (UK) or SHRM-CP (US) helps.', 'People Advisor, HR Generalist'),
  c('Recruiter', 'Human resources', '50 40 85 70 70 75', 'help lead', '0.7 0.3 -0.2 0.7', [2, 5], 'high', false, 'Agencies hire career changers with people or sales experience; show targets and relationships.', 'Talent Acquisition Coordinator, Recruitment Consultant'),
  c('Learning and Development Specialist', 'Human resources', '60 65 85 70 60 60', 'help create', '0.6 0 0.2 0.3', [3, 9], 'high', false, 'Show training you delivered; build one e-learning sample; CIPD L&D or ATD certificates help.', 'Corporate Trainer, L&D Advisor'),
  c('Learning Designer', 'Education technology', '70 80 65 75 40 60', 'create help analyse', '0.2 0 0.4 0.3', [3, 9], 'high', false, 'Build a portfolio of 2-3 e-learning samples (Articulate Rise/Storyline).', 'Instructional Designer, E-learning Developer'),
  c('Corporate Trainer', 'Human resources', '55 60 90 70 70 65', 'help lead', '0.8 0.2 -0.1 0.4', [2, 6], 'some', false, 'Package training you have delivered; a train-the-trainer certificate helps.'),
  c('Career Coach', 'Careers and coaching', '60 55 90 60 60 60', 'help', '0.6 0.4 0.3 0.2', [6, 12], 'high', false, 'A coaching qualification (e.g. ICF-accredited) plus practice hours.', 'Careers Adviser'),
  c('Employee Engagement Coordinator', 'Human resources', '50 70 85 75 55 65', 'help create organise', '0.8 0.3 0 0.4', [3, 8], 'some', false, 'Show events, surveys and communications you ran for colleagues.'),
  c('Teaching Assistant', 'Education', '40 50 85 65 45 70', 'help', '0.7 0 -0.4 0.5', [1, 4], 'low', false, 'Background check plus a short introductory course; volunteering in schools helps.'),
  c('Teacher', 'Education', '60 65 90 80 75 75', 'help lead', '0.8 0 0 0.6', [12, 24], 'low', true, 'Teacher training (PGCE/QTS in the UK, state certification in the US) is required.'),
  c('Tutor', 'Education', '65 50 85 60 50 60', 'help', '0.4 0.5 0.2 0.2', [1, 3], 'high', false, 'Start with tutoring platforms or local adverts in subjects you know well.'),

  // Customer, sales, account management
  c('Customer Success Manager', 'Technology', '60 45 85 70 60 70', 'help organise', '0.6 0 0 0.5', [3, 6], 'high', false, 'Learn a CRM (HubSpot/Salesforce) and customer success basics; apply for junior CS or support roles.', 'Client Success Manager, Account Manager'),
  c('Customer Support Specialist', 'Technology', '55 35 80 65 35 65', 'help', '0.4 -0.3 -0.2 0.5', [1, 3], 'high', false, 'Highlight complaint handling and product knowledge; support roles are a common way into tech.', 'Technical Support, Help Desk Analyst'),
  c('Account Manager', 'Sales', '55 45 85 70 65 65', 'help lead', '0.6 0.2 -0.1 0.5', [2, 6], 'some', false, 'Show long-term customer relationships and revenue you looked after.'),
  c('Sales Development Representative', 'Sales', '45 40 80 65 65 80', 'lead', '0.6 0.2 -0.3 0.8', [1, 4], 'high', false, 'Entry-level tech sales roles hire on attitude and communication; show targets you hit.', 'SDR, Business Development Representative'),
  c('Business Development Manager', 'Sales', '60 55 85 65 80 70', 'lead', '0.5 0.5 0.1 0.7', [4, 12], 'some', false, 'Show deals, partnerships and relationships you built.'),
  c('Customer Experience Manager', 'Retail and services', '65 55 85 70 70 65', 'help organise lead', '0.6 0 0.1 0.4', [4, 9], 'some', false, 'Show improvements to complaints, reviews or service you led.'),
  c('Real Estate Agent', 'Property', '45 40 85 65 70 75', 'lead help', '0.4 0.6 -0.4 0.7', [2, 6], 'low', true, 'Licensing is required in many countries (e.g. US, Canada, Australia).', 'Estate Agent, Realtor'),
  c('Insurance Broker', 'Finance', '60 30 80 65 60 55', 'help lead', '0.4 0 0 0.3', [3, 9], 'some', true, 'Sector qualification (e.g. CII Certificate, state licence) usually needed.'),

  // Data, technology, digital
  c('Data Analyst', 'Technology', '90 45 50 70 35 60', 'analyse', '0 -0.2 0.6 0.3', [6, 12], 'high', false, 'Excel → SQL → Power BI/Tableau; a Google Data Analytics certificate and 2 portfolio projects.', 'Reporting Analyst, BI Analyst'),
  c('Junior Software Developer', 'Technology', '85 65 45 70 30 75', 'build analyse create', '-0.2 0.3 0.6 0.5', [9, 18], 'high', false, 'Bootcamp or self-study plus a portfolio of 3 projects on GitHub.', 'Web Developer, Software Engineer'),
  c('QA Tester', 'Technology', '80 40 45 80 30 60', 'analyse build', '0 -0.4 0.3 0.3', [3, 6], 'high', false, 'ISTQB Foundation plus writing test cases for a real app.', 'Software Tester, QA Analyst'),
  c('IT Support Technician', 'Technology', '70 35 70 70 35 70', 'build help', '0.3 0 -0.4 0.6', [3, 6], 'some', false, 'CompTIA A+ or Google IT Support certificate.', 'Help Desk Technician, Desktop Support'),
  c('Cybersecurity Analyst', 'Technology', '90 45 45 75 40 75', 'analyse build', '0.1 -0.2 0.5 0.7', [12, 24], 'high', false, 'CompTIA Security+ then a SOC analyst role; IT support is a common first step.'),
  c('UX Researcher', 'Technology', '80 65 85 65 45 65', 'analyse help', '0.5 0.3 0.5 0.4', [6, 12], 'high', false, 'A UX course and 2 research case studies (interviews, usability tests).'),
  c('UX/UI Designer', 'Technology', '65 90 65 65 35 70', 'create build', '0.3 0.4 0.5 0.5', [6, 12], 'high', false, 'Learn Figma; build 3 case studies showing problem, process and result.', 'Product Designer'),
  c('Product Manager', 'Technology', '80 70 80 75 80 80', 'lead organise analyse', '0.7 0.3 0.4 0.8', [9, 18], 'high', false, 'Usually an internal move from support, ops or analysis; a PM course and a side product help.'),
  c('Product Owner', 'Technology', '75 55 75 80 65 70', 'organise lead', '0.7 0 0.3 0.6', [6, 12], 'high', false, 'Scrum Product Owner certificate plus experience prioritising work for a team.'),
  c('Scrum Master', 'Technology', '60 45 85 80 70 75', 'organise help lead', '0.8 0 0.1 0.5', [3, 9], 'high', false, 'PSM I or CSM certificate plus evidence of facilitating teams.', 'Agile Coach, Delivery Lead'),
  c('Technical Writer', 'Technology', '75 60 55 75 30 55', 'create analyse', '-0.3 -0.2 0.4 0.2', [3, 9], 'high', false, 'A portfolio of 3 documentation samples (guides, how-tos, API docs).', 'Documentation Specialist'),
  c('Digital Marketing Executive', 'Marketing', '65 75 65 70 45 75', 'create analyse', '0.4 0.3 0.2 0.7', [3, 9], 'high', false, 'Google Ads/Analytics certificates plus a campaign you ran for a small business or cause.', 'Marketing Coordinator, PPC Executive'),
  c('Social Media Manager', 'Marketing', '55 85 70 70 45 80', 'create', '0.3 0.5 0 0.8', [2, 6], 'high', false, 'Grow an account (personal, club or small business) and show the numbers.'),
  c('Content Writer', 'Media', '60 85 55 70 30 60', 'create', '-0.5 0.5 0.4 0.3', [2, 6], 'high', false, 'Publish 5-10 samples in your niche; freelance platforms or a blog to start.', 'Copywriter, Content Editor'),
  c('SEO Specialist', 'Marketing', '80 55 45 70 30 65', 'analyse create', '-0.2 0.2 0.4 0.5', [3, 9], 'high', false, 'Learn SEO fundamentals, then improve a real site and document the results.'),
  c('CRM Administrator', 'Technology', '75 40 55 80 35 60', 'analyse organise build', '0.2 -0.4 0.2 0.3', [3, 9], 'high', false, 'Salesforce Administrator or HubSpot certification; many hire from support or sales ops.', 'Salesforce Admin'),
  c('E-commerce Coordinator', 'Retail and services', '65 60 55 80 40 70', 'organise analyse create', '0.3 0 0 0.6', [2, 6], 'high', false, 'Show stock, online listings or store systems you managed; Shopify experience helps.'),

  // Creative and media
  c('Graphic Designer', 'Creative', '45 90 55 70 30 65', 'create', '-0.2 0.5 0.3 0.5', [6, 12], 'high', false, 'A portfolio of 8-10 pieces; Adobe Illustrator/Photoshop or Figma.'),
  c('Video Editor', 'Media', '55 85 45 75 30 65', 'create build', '-0.5 0.3 0 0.5', [4, 9], 'high', false, 'A showreel of edited work; Premiere Pro or DaVinci Resolve.'),
  c('Photographer', 'Creative', '45 85 70 70 40 70', 'create', '-0.2 0.7 -0.3 0.6', [3, 9], 'low', false, 'Portfolio plus a niche (events, products, property).'),
  c('Sound Designer', 'Media', '65 90 45 75 30 65', 'create build', '-0.5 0.4 0.2 0.4', [3, 9], 'high', false, 'A reel of sound work for games, film or apps; strong DAW skills.', 'Audio Designer'),
  c('Podcast Producer', 'Media', '55 80 75 80 45 70', 'create organise', '0.3 0.4 0 0.6', [2, 6], 'high', false, 'Produce a pilot series; show editing, guest booking and release planning.'),
  c('Brand Designer', 'Creative', '55 90 65 70 40 65', 'create', '0.1 0.4 0.4 0.5', [4, 12], 'high', false, 'A portfolio with 2-3 full brand identity projects.'),
  c('Interior Designer', 'Creative', '60 90 75 75 45 65', 'create help', '0.3 0.4 0 0.5', [9, 24], 'low', false, 'A diploma course and portfolio; start with residential projects.'),
  c('Copywriter', 'Marketing', '60 90 65 65 40 65', 'create lead', '0 0.4 0.4 0.5', [3, 9], 'high', false, 'Write 6-8 spec ads and landing pages for real or imagined brands.'),

  // Health, care, community
  c('Care Coordinator', 'Health and care', '55 35 85 85 55 65', 'help organise', '0.6 -0.2 -0.4 0.5', [1, 4], 'some', false, 'Care experience plus scheduling skills; many providers train coordinators in-house.', 'Care Scheduler, Patient Coordinator'),
  c('Healthcare Administrator', 'Health and care', '60 30 70 85 45 55', 'organise help', '0.5 -0.6 -0.3 0.3', [1, 4], 'some', false, 'Admin or customer experience plus medical terminology basics.', 'Medical Receptionist, Practice Administrator'),
  c('Social Worker', 'Community', '65 40 90 70 60 70', 'help', '0.7 0 0.1 0.6', [24, 36], 'low', true, 'A social work degree and professional registration are required.'),
  c('Support Worker', 'Health and care', '35 40 85 60 40 70', 'help', '0.6 0 -0.6 0.5', [0, 2], 'low', false, 'Entry-level with in-house training and background checks.'),
  c('Occupational Therapy Assistant', 'Health and care', '50 55 85 65 40 65', 'help build', '0.6 0 -0.5 0.4', [3, 12], 'low', false, 'Care or support experience; some regions require a short certificate.'),
  c('Fitness Coach', 'Sport and fitness', '45 55 85 65 70 65', 'help lead', '0.6 0.6 -0.7 0.4', [2, 6], 'low', true, 'A Level 3 PT (UK) or NASM/ACE (US) certification.', 'Personal Trainer'),
  c('Community Engagement Officer', 'Community', '50 65 90 70 65 70', 'help organise', '0.8 0.3 -0.1 0.5', [3, 9], 'some', false, 'Show volunteering, events or outreach you led.', 'Community Development Officer'),
  c('Fundraising Officer', 'Charity', '50 65 85 70 65 65', 'help lead create', '0.6 0.2 0 0.5', [3, 9], 'some', false, 'Show events, sales or donor relationships; the Institute of Fundraising certificate helps.'),
  c('Volunteer Coordinator', 'Charity', '45 50 85 80 65 65', 'help organise', '0.7 0 -0.3 0.4', [1, 4], 'some', false, 'Show people you recruited, trained or scheduled.'),
  c('Mental Health Support Worker', 'Health and care', '45 45 90 60 45 70', 'help', '0.6 0 0 0.5', [1, 6], 'some', false, 'Mental Health First Aid plus lived or care experience; providers train on the job.'),
  c('Dental Nurse', 'Health and care', '50 30 75 80 35 55', 'help', '0.6 -0.7 -0.7 0.3', [12, 24], 'low', true, 'A recognised dental nursing qualification and registration.'),
  c('Paramedic', 'Health and care', '70 40 85 80 75 90', 'help', '0.7 0.2 -0.7 1', [24, 36], 'low', true, 'A paramedic science degree or apprenticeship and registration.'),

  // Finance and admin
  c('Bookkeeper', 'Finance', '80 25 45 85 30 45', 'analyse organise', '-0.5 -0.8 0 -0.4', [3, 9], 'high', false, 'AAT Level 2-3 (UK) or a bookkeeping certificate plus Xero/QuickBooks.'),
  c('Payroll Administrator', 'Finance', '75 25 50 85 30 45', 'analyse organise', '-0.2 -0.8 0 -0.3', [3, 6], 'some', false, 'A payroll course (CIPP) plus Excel and accuracy evidence.'),
  c('Financial Analyst', 'Finance', '90 40 55 75 45 55', 'analyse', '0 -0.4 0.6 0.3', [9, 24], 'high', false, 'Advanced Excel and modelling; CFA Level 1 or an accounting qualification helps.'),
  c('Accounts Assistant', 'Finance', '75 25 50 80 30 45', 'analyse organise', '0.1 -0.7 0 -0.2', [2, 6], 'some', false, 'AAT Level 2 or equivalent, plus Excel.'),
  c('Mortgage Advisor', 'Finance', '65 30 85 70 55 55', 'help analyse', '0.4 -0.3 0 0.2', [3, 9], 'some', true, 'A regulated mortgage qualification (e.g. CeMAP in the UK).'),
  c('Claims Handler', 'Finance', '65 30 75 75 40 55', 'help analyse', '0.3 -0.6 0 0.3', [1, 4], 'high', false, 'Customer service and investigation experience; trained on the job.'),

  // Hospitality, retail, trades
  c('Hospitality Manager', 'Hospitality', '55 50 85 85 80 85', 'organise lead help', '0.8 0.2 -0.6 0.9', [3, 9], 'low', false, 'Supervisor experience in hospitality or retail; food safety and licensing certificates.', 'Restaurant Manager, Hotel Manager'),
  c('Retail Store Manager', 'Retail and services', '60 40 80 85 80 75', 'organise lead', '0.8 -0.2 -0.6 0.7', [3, 9], 'low', false, 'Assistant manager or supervisor first; show sales, stock and team results.'),
  c('Visual Merchandiser', 'Retail and services', '45 85 55 75 40 65', 'create build', '0.3 0.3 -0.6 0.5', [2, 6], 'low', false, 'A portfolio of displays you created.'),
  c('Travel Consultant', 'Travel', '50 50 85 75 50 65', 'help organise', '0.5 0 -0.2 0.5', [1, 4], 'some', false, 'Customer service experience; agencies train on booking systems.'),
  c('Electrician', 'Trades', '75 40 50 80 40 60', 'build', '-0.2 -0.2 -0.9 0.3', [24, 48], 'low', true, 'An apprenticeship or accredited course and licensing.'),
  c('Construction Estimator', 'Construction', '85 35 55 80 45 55', 'analyse build', '0 -0.5 0 0.3', [6, 12], 'some', false, 'Trade or site experience plus estimating software; quantity surveying courses help.', 'Cost Estimator'),
  c('Site Manager', 'Construction', '65 40 75 85 80 75', 'build lead organise', '0.6 0 -0.7 0.7', [6, 18], 'low', true, 'Site management safety certificates (e.g. SMSTS, CSCS) and trade experience.'),
  c('Building Surveyor', 'Construction', '80 45 65 75 50 55', 'analyse build', '0.2 -0.3 -0.2 0.3', [24, 48], 'some', true, 'A degree-level or apprenticeship route with professional accreditation.'),
  c('Maintenance Planner', 'Manufacturing', '75 35 55 85 45 60', 'organise build analyse', '0.3 -0.5 -0.4 0.4', [3, 9], 'low', false, 'Maintenance or trade experience plus planning software (e.g. SAP PM).'),
  c('Field Service Technician', 'Engineering', '75 45 65 75 40 75', 'build help', '-0.1 0.4 -0.9 0.6', [3, 12], 'low', false, 'Technical or trade background plus manufacturer training.'),

  // Public sector, policy, research, law
  c('Policy Officer', 'Public sector', '85 55 70 70 50 55', 'analyse help', '0.4 -0.2 0.7 0.3', [6, 12], 'some', false, 'Writing samples (briefings) and frontline experience; graduate or fast-stream schemes.', 'Policy Advisor'),
  c('Research Assistant', 'Research', '85 55 50 75 30 55', 'analyse', '-0.2 -0.2 0.8 0.2', [3, 9], 'high', false, 'Show research, data or report writing; university and charity roles hire career changers.'),
  c('Paralegal', 'Legal', '80 30 65 85 35 50', 'analyse organise help', '0.2 -0.7 0.3 0.2', [6, 12], 'some', false, 'A paralegal certificate plus admin or case-handling experience.'),
  c('Housing Officer', 'Public sector', '55 35 85 75 55 65', 'help organise', '0.5 -0.3 -0.3 0.5', [2, 6], 'low', false, 'Customer and casework experience; CIH qualifications help.'),
  c('Emergency Dispatcher', 'Public sector', '65 30 80 75 60 85', 'help', '0.5 -0.6 -0.3 0.9', [2, 4], 'low', false, 'Calm-under-pressure customer experience; services train in-house.', '999 Call Handler, 911 Dispatcher'),
  c('Probation Officer', 'Justice', '65 40 90 70 65 70', 'help', '0.6 -0.2 0.1 0.6', [12, 24], 'low', true, 'A recognised probation qualification or trainee scheme.'),
  c('Grants Officer', 'Charity', '75 50 65 80 40 50', 'analyse help organise', '0.2 -0.4 0.4 0.2', [3, 9], 'high', false, 'Show writing, budgeting and reporting experience.'),

  // Environment, outdoors, transport
  c('Sustainability Coordinator', 'Environment', '70 65 75 75 55 65', 'help analyse organise', '0.6 0 0.4 0.5', [6, 12], 'some', false, 'A sustainability course (e.g. IEMA Foundation) plus a green project you led.'),
  c('Park Ranger', 'Environment', '50 45 70 65 50 70', 'help build', '0.3 0.3 -0.8 0.5', [6, 18], 'low', false, 'Volunteering with conservation groups plus outdoor certificates.'),
  c('Driving Instructor', 'Transport', '50 35 85 70 55 55', 'help', '0.2 0.5 -0.7 0.2', [4, 9], 'low', true, 'Instructor qualification and registration (e.g. ADI in the UK).'),

  // Self-employed and creator economy
  c('Freelance Consultant', 'Self-employed', '75 65 80 75 75 80', 'lead help analyse', '-0.3 0.8 0.4 0.7', [3, 12], 'high', false, 'Package your strongest expertise into an offer; land two paying clients through your network.', 'Independent Consultant'),
  c('Digital Product Creator', 'Self-employed', '60 85 55 80 50 80', 'create build', '-0.7 0.9 0.3 0.7', [3, 9], 'high', false, 'Launch a small product to an audience; validate before building more.', 'Indie Maker, Online Course Creator'),
  c('Virtual Assistant', 'Self-employed', '55 40 70 85 35 70', 'organise help', '-0.3 0.6 -0.2 0.5', [1, 3], 'high', false, 'Offer diary, inbox and admin support to small businesses; start with 1-2 clients.'),
  // Second tranche (see careers-extra.ts)
  ...EXTRA_ROWS.map(r => c(...r)),
  // Creative, craft and media tranche (see careers-creative.ts)
  ...CREATIVE_ROWS.map(r => c(...r)),
  // Professional, technical and service tranche (see careers-more.ts)
  ...MORE_ROWS.map(r => c(...r)),
  // Lesser-known and hybrid roles (see careers-hybrid.ts)
  ...HYBRID_ROWS.map(r => c(...r)),
  // Business and organisation roles (see careers-business.ts)
  ...BUSINESS_ROWS.map(r => c(...r)),
]

// O*NET's interest code (from real job data) replaces our hand-tagged interests where a career
// was matched to an O*NET occupation; its work-style ratings refine the expected personality.
const FROM_LETTER: Record<string, Interest> = { R: 'build', I: 'analyse', A: 'create', S: 'help', E: 'lead', C: 'organise' }
for (const career of CAREERS) {
  const o = ONET_CAREERS[career.id]
  if (!o) continue
  const letters = o[1].split('').map(l => FROM_LETTER[l]).filter(Boolean)
  if (letters.length) { career.ownInterests = career.interests; career.interests = letters }
  career.onet = { soc: o[0], ...(o[2] ? { workStyles: o[2] } : {}) }
}

export const CAREER_MAP = Object.fromEntries(CAREERS.map(c => [c.id, c]))
