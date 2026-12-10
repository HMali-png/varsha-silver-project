import { createHash, randomBytes } from 'node:crypto';
import { all, get, migrate } from './db.mjs';
import { defaults } from './catalogue.mjs';

migrate();
export const digest = (token: string) => createHash('sha256').update(token).digest('hex');
export const token = () => randomBytes(32).toString('hex');
export const sessionName = 'varsha_owner';
export const owner = (session?: string) => Boolean(session && get('SELECT 1 FROM sessions WHERE token=? AND expires>?',digest(session),Date.now()));
export const settings = (): Record<string,string> => ({...defaults,...Object.fromEntries(all('SELECT key,value FROM settings').map(row => [row.key,row.value]))});
export const categories = () => all('SELECT * FROM categories ORDER BY rowid');
export const variants = (id: number) => all('SELECT * FROM variants WHERE product=? AND active=1 ORDER BY id',id);
export const stockRevision = (id: number) => digest(JSON.stringify(variants(id).map(row=>[row.id,row.size,row.stock])));
export const photos = (id: number) => all('SELECT id,alt,position,cover,source FROM photos WHERE product=? ORDER BY cover DESC, position,id',id);
export const localDay = (date = new Date()) => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(date);
export const money = (paise: number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2,minimumFractionDigits:0}).format(paise/100);
export const phoneLink = (phone: string) => 'tel:+' + (phone.replace(/\D/g,'').replace(/^0/,'').length === 10 ? '91' : '') + phone.replace(/\D/g,'').replace(/^0/,'');
export const photoUrl = (photo: {id:number,source?:string|null}) => photo.source || '/api/photo/'+photo.id;
export function instagramLink(value: string): string | null {
  const url = URL.parse(value);
  if (!url || url.protocol !== 'https:' || !['instagram.com','www.instagram.com'].includes(url.hostname) ||
      url.username || url.password || url.port || url.pathname === '/') return null;
  return url.href;
}
