// 20 fictional people covering Youbility's main audiences. Used by the eval to
// check that AI answers stay specific, faithful and useful for everyone.

export interface Persona {
  id: string
  name: string
  country: string
  role: string
  target: string
  summary: string
  capabilities: string[]
  missing: string
  /** raw, messy experience text, like a real user would type */
  story: string
  location: string
  gap?: { period: string; reason: string; during: string }
}

export const PERSONAS: Persona[] = [
  { id: 'teacher-ld', name: 'Amira', country: 'UK', role: 'Secondary school teacher', target: 'Learning Designer', summary: '9 years teaching science; leads the department’s curriculum redesign.', capabilities: ['Curriculum design', 'Explaining complex ideas', 'Assessment design'], missing: 'Instructional design certificate, Articulate Storyline', story: 'we had loads of kids failing the GCSE chem paper so I rewrote the year 10 scheme of work and made revision booklets, results went up from 52% to 71% passing over two years', location: 'Leeds, UK' },
  { id: 'carer-ops', name: 'Dave', country: 'UK', role: 'Senior care worker', target: 'Operations Coordinator', summary: 'Runs rotas and audits at a 40-bed care home.', capabilities: ['Scheduling', 'Compliance', 'Calm under pressure'], missing: 'Operations management qualification', story: 'CQC inspection was coming and our medication records were a mess, I set up a weekly audit checklist and trained the night staff, we got rated Good', location: 'Bristol, UK' },
  { id: 'military-pm', name: 'Marcus', country: 'US', role: 'US Army logistics sergeant', target: 'Project Manager', summary: '12 years in Army logistics, led teams of up to 30.', capabilities: ['Logistics planning', 'Team leadership', 'Risk management'], missing: 'PMP, bachelor’s degree', story: 'during a deployment I coordinated moving equipment for 400 soldiers across 3 bases in 6 weeks with zero lost items', location: 'San Antonio, TX' },
  { id: 'nurse-ux', name: 'Priya', country: 'Canada', role: 'Registered nurse', target: 'UX Researcher', summary: 'ICU nurse, involved in rolling out a new charting system.', capabilities: ['Observation', 'Empathy', 'Process mapping'], missing: 'UX bootcamp, portfolio', story: 'when the hospital switched charting software I collected feedback from 25 nurses and wrote up the pain points for the IT team who changed two screens', location: 'Toronto, Canada' },
  { id: 'retail-hr', name: 'Sian', country: 'UK', role: 'Retail store manager', target: 'HR Advisor', summary: 'Manages 35 staff, handles hiring and disciplinaries.', capabilities: ['People management', 'Recruitment', 'Difficult conversations'], missing: 'CIPD Level 5', story: 'staff turnover was really high so I started proper inductions and buddy system, people stayed longer', location: 'Cardiff, UK' },
  { id: 'returner-data', name: 'Helen', country: 'UK', role: 'Former finance administrator', target: 'Data Analyst', summary: 'Returning after 5 years caring for children; strong Excel.', capabilities: ['Excel', 'Accuracy', 'Reconciliation'], missing: 'Degree in data, SQL', story: 'I built a spreadsheet at my old job that matched invoices automatically, saved the team a day a month', location: 'Manchester, UK', gap: { period: '2019 to 2024', reason: 'Caring responsibilities', during: 'Volunteer treasurer for the PTA, Google Data Analytics course' } },
  { id: 'chef-pm', name: 'Luca', country: 'Australia', role: 'Head chef', target: 'Operations Manager', summary: 'Runs a 120-cover kitchen, supplier contracts and budgets.', capabilities: ['Cost control', 'Team leadership', 'Supplier negotiation'], missing: 'Business degree', story: 'food costs were too high so I renegotiated with suppliers and changed the menu, got food cost down to 28%', location: 'Melbourne, Australia' },
  { id: 'grad-marketing', name: 'Zoe', country: 'US', role: 'Recent graduate (History)', target: 'Marketing Coordinator', summary: 'Ran the university history society’s social media.', capabilities: ['Writing', 'Research', 'Event organisation'], missing: 'Marketing internship', story: 'I ran our society instagram and got it from 200 to 1,100 followers and we sold out our speaker event', location: 'Chicago, IL' },
  { id: 'police-compliance', name: 'Tom', country: 'UK', role: 'Police sergeant', target: 'Compliance Officer', summary: '15 years policing, investigations and evidence handling.', capabilities: ['Investigation', 'Report writing', 'Regulation'], missing: 'ICA compliance certificate', story: 'I reviewed our evidence storage process after some items went missing and wrote a new procedure that the whole division adopted', location: 'Birmingham, UK' },
  { id: 'admin-ea', name: 'Grace', country: 'Ireland', role: 'Office administrator', target: 'Executive Assistant', summary: 'Supports a 20-person office, manages diaries and travel.', capabilities: ['Organisation', 'Discretion', 'Stakeholder management'], missing: 'Degree', story: 'organised the company offsite for 60 people in Galway under budget', location: 'Dublin, Ireland' },
  { id: 'trades-estimator', name: 'Kwame', country: 'UK', role: 'Electrician', target: 'Construction Estimator', summary: 'Self-employed electrician for 10 years, prices his own jobs.', capabilities: ['Costing', 'Reading drawings', 'Client management'], missing: 'Quantity surveying qualification', story: 'I price about 8 jobs a month and win most of them, I know what materials cost', location: 'London, UK' },
  { id: 'callcentre-cs', name: 'Rosa', country: 'US', role: 'Call centre agent', target: 'Customer Success Manager', summary: 'Top performer on a 50-seat inbound team.', capabilities: ['De-escalation', 'Product knowledge', 'Coaching peers'], missing: 'SaaS experience', story: 'I trained new hires on our refund process and our team complaints went down', location: 'Phoenix, AZ' },
  { id: 'musician-teacher', name: 'Ollie', country: 'New Zealand', role: 'Session musician', target: 'Music Teacher', summary: 'Freelance musician who runs community workshops.', capabilities: ['Performance', 'Teaching groups', 'Self-management'], missing: 'Teaching qualification', story: 'I run a weekly ukulele group for 15 kids at the community centre', location: 'Wellington, NZ' },
  { id: 'pharma-sales-ld', name: 'Fatima', country: 'UK', role: 'Pharmaceutical sales rep', target: 'Learning & Development Manager', summary: 'Trains new reps, top seller 3 years running.', capabilities: ['Presenting', 'Coaching', 'Relationship building'], missing: 'CIPD L&D qualification', story: 'I created the onboarding pack for new reps in my region and new reps hit target faster', location: 'Reading, UK' },
  { id: 'warehouse-supply', name: 'Pavel', country: 'UK', role: 'Warehouse supervisor', target: 'Supply Chain Analyst', summary: 'Supervises 18 pickers; tracks KPIs in Excel.', capabilities: ['KPI tracking', 'Process improvement', 'Team supervision'], missing: 'Degree, CIPS', story: 'I moved the fast-selling stock closer to the packing area and pick rates went up', location: 'Northampton, UK' },
  { id: 'social-worker-policy', name: 'Leah', country: 'Canada', role: 'Social worker', target: 'Policy Analyst', summary: 'Child protection social worker, writes court reports.', capabilities: ['Case analysis', 'Report writing', 'Stakeholder liaison'], missing: 'Master’s in public policy', story: 'I wrote a briefing about gaps in youth housing that my manager took to the city council', location: 'Vancouver, Canada' },
  { id: 'burnout-reset', name: 'Jordan', country: 'US', role: 'Former investment banking analyst', target: 'Product Analyst', summary: 'Left banking after burnout; strong modelling skills.', capabilities: ['Financial modelling', 'Analysis', 'Presenting to execs'], missing: 'Product experience', story: 'built the model for a deal, worked crazy hours', location: 'New York, NY', gap: { period: 'Jan 2024 to Nov 2024', reason: 'Burnout / reset', during: 'Took a product management course and built a budgeting app side project' } },
  { id: 'hairdresser-hr', name: 'Chloe', country: 'Australia', role: 'Salon owner', target: 'Recruitment Consultant', summary: 'Ran a salon with 6 stylists for 7 years.', capabilities: ['Sales', 'Hiring', 'Client retention'], missing: 'Recruitment experience', story: 'I hired and trained all 6 of my stylists and most stayed over 3 years', location: 'Brisbane, Australia' },
  { id: 'vague-user', name: 'Sam', country: 'UK', role: 'Customer service', target: 'Something in an office', summary: '', capabilities: [], missing: '', story: 'i helped customers and stuff', location: 'UK' },
  { id: 'senior-exec', name: 'Rajesh', country: 'UK', role: 'Head of IT operations', target: 'Chief Operating Officer', summary: '20 years in IT ops, runs a 70-person department.', capabilities: ['Strategy', 'Budget ownership', 'Change management'], missing: 'MBA', story: 'led a data centre migration for 300 servers with no unplanned downtime and cut hosting costs by £1.2m a year', location: 'London, UK' },
]

/** Inputs for each tool in the eval, built from a persona. */
export function inputsFor(slug: string, p: Persona): Record<string, unknown> {
  switch (slug) {
    case 'credential-bridge': return { target: p.target, missing: p.missing, country: p.country === 'New Zealand' ? 'Other' : p.country }
    case 'star-story': return { experience: p.story, capability: p.capabilities[0] || '' }
    case 'achievement-miner': return { memory: p.story }
    case 'linkedin-makeover': return { target: p.target, headline: p.role, about: p.summary }
    case 'pitch-builder': return { target: p.target, setting: 'Networking event' }
    case 'gap-explainer': return p.gap ? { ...p.gap, target: p.target } : { period: '2023', reason: 'Other', during: 'Not sure', target: p.target }
    case 'salary-reality': return { target: p.target, location: p.location }
    case 'income-keeper': return { current: p.country === 'US' ? '$52,000' : '£32,000', floor: p.country === 'US' ? '$45,000' : '£27,000', location: p.location, target: p.target }
    case 'career-compare': return { careerA: p.target, careerB: 'Project Coordinator', careerC: '', priorities: ['Pay', 'Speed to switch'] }
    default: return { target: p.target }
  }
}
