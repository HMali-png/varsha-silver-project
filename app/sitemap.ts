import type { MetadataRoute } from 'next';
import { all } from '../lib/db.mjs';
import { settings } from '../lib/shop';
import { curatedCollections,optionalPolicies } from '../lib/catalogue.mjs';
import { publicOrigin } from '../lib/public-origin';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const site = publicOrigin();
  if (!site) return [];
  const config=settings();
  const paths = ['/', '/collections', '/new-arrivals', '/bestsellers', '/about', '/contact', '/faq', '/policies/shipping', '/policies/returns', '/policies/privacy',
    ...Object.keys(optionalPolicies).filter(key=>config[key]?.trim()).map(key=>'/policies/'+key),
    ...all("SELECT DISTINCT collection FROM products WHERE status='published' AND is_sample=0 ORDER BY collection")
      .filter(({collection})=>Object.hasOwn(curatedCollections,collection))
      .map(({collection})=>'/edits/'+collection),
    ...all("SELECT DISTINCT category FROM products WHERE status='published' AND is_sample=0 ORDER BY category")
      .map(({category}) => '/collections/' + encodeURIComponent(category)),
    ...all("SELECT slug FROM products WHERE status='published' AND is_sample=0").map(({slug}) => '/products/' + slug)];
  return paths.map(path => ({url:new URL(path, site).href}));
}
