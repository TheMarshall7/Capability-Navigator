import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'
import { PROTECTED_ROUTES } from '@/lib/routes'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

/** Search engines may read the public pages; private app pages, APIs and personal links are off limits. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: '*',
      allow: ['/', '/assessment/quick', ...(PERSONALITY_TYPES_ENABLED ? ['/personalities'] : []), '/toolkit', '/transitions'],
      // the more specific allow ('/assessment/quick') wins over the '/assessment' disallow
      disallow: ['/api/', '/auth', '/p/', '/endorse/', '/badge/', ...PROTECTED_ROUTES],
    }],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  }
}
