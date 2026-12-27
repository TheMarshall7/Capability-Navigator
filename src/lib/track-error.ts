// Records that something broke, without anything identifying: the kind of error and the
// first part of the address only (later parts can hold private link codes). No messages.
import { trackEvent } from '@/lib/analytics'

/** Window event raised when a change didn't reach the person's account. */
export const SAVE_FAILED = 'yb-save-failed'

let count = 0

export function trackError(error: unknown, from: string) {
  if (count++ >= 10) return // a looping error shouldn't flood the events
  const name = (error as { name?: unknown } | null)?.name
  trackEvent('client_error', {
    kind: typeof name === 'string' ? name.slice(0, 40) : 'unknown',
    area: typeof window === 'undefined' ? '' : `/${window.location.pathname.split('/')[1] ?? ''}`,
    from,
  })
}
