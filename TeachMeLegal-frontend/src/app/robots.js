import { getSiteUrl } from '../lib/siteConfig';

export const dynamic = 'force-dynamic';

export default function robots() {
  const baseUrl = getSiteUrl();
  const disallowPrivate = ['/admin', '/admin/', '/api/', '/account', '/checkout'];

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/llms.txt', '/llms-full.txt', '/sitemap.xml'],
        disallow: disallowPrivate,
      },
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'],
        allow: ['/', '/blog/', '/books/', '/courses', '/about', '/llms.txt', '/llms-full.txt'],
        disallow: disallowPrivate,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
