/** Routes that require sign-in. Shared by the nav and the client auth guard. */
export const PROTECTED_ROUTES = [
  '/dashboard', '/cv-upload', '/cv-review', '/cv-builder', '/questionnaire',
  '/generating', '/profile', '/pathways', '/roadmap', '/feedback', '/share', '/settings',
  '/coach', '/outcome',
  '/tools', '/library', '/jobs', '/tracker', '/interview', '/momentum', '/stories', '/portfolio',
  '/network', '/practice', '/badges', '/sprints', '/journal', '/runway', '/checkin', '/mentors', '/cohort', '/brain', '/discover', '/assessment',
]

export const isProtected = (pathname?: string | null) =>
  !!pathname && PROTECTED_ROUTES.some(p => pathname === p || pathname.startsWith(p + '/'))

/** App pages that also work without an account (answers stay on the device). */
const OPEN_TO_VISITORS = ['/assessment/quick']

export const needsSignIn = (pathname?: string | null) =>
  isProtected(pathname) && !OPEN_TO_VISITORS.includes(pathname!)
