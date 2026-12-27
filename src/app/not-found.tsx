import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-[28px] font-bold text-ink">We couldn’t find that page</h1>
      <p className="mt-2 max-w-sm text-slate">The link may be old or mistyped.</p>
      <Link href="/" className="mt-6 rounded-xl bg-yb-600 px-6 py-3 font-semibold text-white no-underline">Back to Youbility</Link>
    </div>
  )
}
