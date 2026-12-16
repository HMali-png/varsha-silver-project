export function publicOrigin(): URL | null {
  if(process.env.SHOP_LOCAL_MODE==='preview')return null;
  const site = URL.parse(process.env.SHOP_ORIGIN || '');
  if (site?.protocol !== 'https:' || !site.hostname.includes('.') ||
      /^\d+\.\d+\.\d+\.\d+$/.test(site.hostname) ||
      /\.(localhost|local|test|invalid|example|internal)$/.test(site.hostname) ||
      site.username || site.password || site.pathname !== '/' || site.search || site.hash) return null;
  return site;
}
