// Server-side failure alerts. Every failure is logged; if ALERT_EMAIL and email are set up,
// you also get one email per kind of failure per hour. Only pass short labels here, never
// anything a person typed, their email or their documents.
import { sendEmail } from '@/lib/email'

const lastSent = new Map<string, number>()
const HOUR = 3_600_000

export async function reportError(where: string, what = 'failed'): Promise<void> {
  console.error(`[alert] ${where}: ${what}`)
  const to = process.env.ALERT_EMAIL
  if (!to) return
  const key = `${where}|${what}`
  if (Date.now() - (lastSent.get(key) ?? 0) < HOUR) return
  lastSent.set(key, Date.now())
  const line = `${where}: ${what} (${new Date().toISOString()})`
  await sendEmail({ to, subject: `Youbility problem: ${where}`, text: `${line}\nSee the server logs for detail.`, html: `<p>${line}</p><p>See the server logs for detail.</p>` })
}
