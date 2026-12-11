// The public site address, for sitemaps, canonical links and structured data.
// Set NEXT_PUBLIC_APP_URL to the custom domain when there is one; on Vercel the
// production domain is used automatically until then.
export const SITE_NAME = 'Youbility'

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
    || 'https://youbility.vercel.app'
  return raw.replace(/\/$/, '')
}

/** JSON-LD as a script tag body. */
export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') })
