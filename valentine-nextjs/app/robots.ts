import type { MetadataRoute } from 'next'

const BASE = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Landing/criação pode ser indexada; experiências pessoais e dashboard não.
      { userAgent: '*', allow: '/', disallow: ['/p/', '/dashboard', '/auth', '/api/'] },
    ],
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  }
}
