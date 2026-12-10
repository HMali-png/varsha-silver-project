import type { MetadataRoute } from 'next';
import { publicOrigin } from '../lib/public-origin';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const site = publicOrigin();
  return site ? {
    rules: { userAgent: '*', disallow: ['/api/admin/'] },
    sitemap: new URL('/sitemap.xml', site).href,
  } : { rules: { userAgent: '*', disallow: '/' } };
}
