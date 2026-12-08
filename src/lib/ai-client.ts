'use client'

/** Call a Youbility AI task from the browser. Throws a friendly Error on failure. */
export async function callAi<T>(task: string, body: Record<string, unknown>): Promise<{ data: T; demo?: boolean }> {
  const res = await fetch(`/api/ai/${task}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  let json: { data?: T; demo?: boolean; error?: string } = {}
  try {
    json = await res.json()
  } catch {
    /* non-JSON */
  }
  if (!res.ok || !json.data) throw new Error(json.error || 'Something went wrong. Please try again.')
  return { data: json.data, demo: json.demo }
}
