// Real UK training routes for a career, with official places to look them up.
// Deliberately no prices or course names: costs and funding change and depend on the
// person, so each route says what to check and links to the official finder.

import type { Career } from './careers'

export interface TrainingRoute { kind: 'apprenticeship' | 'course' | 'bootcamp' | 'degree' | 'portfolio' | 'registration' | 'credit'; title: string; note: string; href?: string; linkLabel?: string }

const FIND_COURSE = 'https://nationalcareers.service.gov.uk/find-a-course'
const FIND_APPRENTICESHIP = 'https://www.findapprenticeship.service.gov.uk/'
const BOOTCAMPS = 'https://www.gov.uk/guidance/find-a-skills-bootcamp'
const ACCESS_HE = 'https://www.accesstohe.ac.uk/'
const OU = 'https://www.open.ac.uk/courses'

const BOOTCAMP_SECTORS = /technology|engineering|construction|manufacturing|logistics|transport|trades|environment|property|science/i
const NO_APPRENTICESHIP = /self-employed|social media|visual arts|performing|^music$|^crafts$/i
const PORTFOLIO_LED = /creative|visual arts|performing|fashion|film|^music$|^media$|crafts|^design$|self-employed|social media|publishing|^arts$|food/i

export function trainingRoutes(c: Pick<Career, 'regulated' | 'months' | 'industry' | 'title'>): TrainingRoute[] {
  const [lo, hi] = c.months
  const routes: TrainingRoute[] = []

  if (c.regulated) {
    routes.push({ kind: 'registration', title: 'Required qualification or registration', note: `${c.title} needs an approved qualification, licence or registration. Check the official regulator or professional body for the approved routes before you pay for any course.` })
  }
  if (c.regulated && hi >= 24) {
    routes.push({ kind: 'degree', title: 'Degree route, with or without A-levels', note: 'If you didn’t go to university, an Access to Higher Education Diploma is a recognised way in for adults. The Open University offers part-time study while you keep working.', href: ACCESS_HE, linkLabel: 'Access to HE courses' })
  }
  if (!NO_APPRENTICESHIP.test(c.industry) && hi >= 6) {
    routes.push({ kind: 'apprenticeship', title: 'Apprenticeship (open to adults)', note: 'You earn while you learn. There is no upper age limit, and your employer and the government usually cover the training. Search for live vacancies in this area.', href: FIND_APPRENTICESHIP, linkLabel: 'Find an apprenticeship' })
  }
  if (BOOTCAMP_SECTORS.test(c.industry) && hi <= 18 && !c.regulated) {
    routes.push({ kind: 'bootcamp', title: 'Skills Bootcamp', note: 'Short, employer-linked training of up to a few months in sectors such as digital, engineering and construction. Many are free or part-funded if you are eligible.', href: BOOTCAMPS, linkLabel: 'Find a Skills Bootcamp' })
  }
  if (PORTFOLIO_LED.test(c.industry) && !c.regulated) {
    routes.push({ kind: 'portfolio', title: 'Build a portfolio and a track record', note: 'Employers and clients in this field mostly look at your work. Make three to five finished pieces, show your process, and take paid or volunteer projects to build references.' })
  }
  if (!c.regulated && hi <= 9) {
    routes.push({ kind: 'course', title: 'Short course or certificate', note: 'A few weeks to months, often online or evenings. Choose one that employers in job adverts name, and ask the provider for an outcomes record.', href: FIND_COURSE, linkLabel: 'Search courses' })
  } else if (routes.length < 3) {
    routes.push({ kind: 'course', title: 'Find an approved course', note: 'Search accredited courses near you or online, and check whether you qualify for funding or a loan.', href: FIND_COURSE, linkLabel: 'Search courses' })
  }
  if (hi >= 6 || c.regulated) {
    routes.push({ kind: 'credit', title: 'Ask for credit for what you already know', note: 'Many providers can shorten a course if you can show relevant experience. Ask about accreditation of prior learning before you enrol.' })
  }
  return routes.slice(0, 4)
}

export { OU as OPEN_UNIVERSITY_URL }
