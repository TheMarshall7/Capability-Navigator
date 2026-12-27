// Sends one email through Resend. Server only. Returns false (never throws) when email
// isn't set up or the send fails, so callers can say honestly what happened.
export const emailFrom = () => process.env.EMAIL_FROM || process.env.NUDGE_FROM_EMAIL || ''
export const emailReady = () => !!(process.env.RESEND_API_KEY && emailFrom())

export async function sendEmail(msg: { to: string; subject: string; html: string; text: string }): Promise<boolean> {
  if (!emailReady()) return false
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: emailFrom(), ...msg }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) console.error('[email] send failed with status', res.status)
    return res.ok
  } catch (err) {
    console.error('[email] send failed:', (err as Error).name)
    return false
  }
}
