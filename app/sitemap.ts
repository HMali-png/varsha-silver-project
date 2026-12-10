import type { MetadataRoute } from 'next';
import { all } from '../lib/db.mjs';
import { categories } from '../lib/shop';
import { publicOrigin } from '../lib/public-origin';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const site = publicOrigin();
  if (!site) return [];
  const paths = ['/', '/collections', '/new-arrivals', '/bestsellers', '/about', '/contact', '/faq', '/policies/shipping', '/policies/returns', '/policies/privacy',
    ...categories().map(({slug}) => '/collections/' + slug),
    ...all("SELECT slug FROM products WHERE status='published' AND is_sample=0").map(({slug}) => '/products/' + slug)];
  return paths.map(path => ({url:new URL(path, site).href}));
}
