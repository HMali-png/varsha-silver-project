import { createHash, randomBytes } from 'node:crypto';
import { all, get, migrate, run } from './db.mjs';
import { defaults } from './catalogue.mjs';

migrate();
export const digest = (token: string) => createHash('sha256').update(token).digest('hex');
export const token = () => randomBytes(32).toString('hex');
export const sessionName = 'varsha_owner';
const sessionIdleMs = 30 * 60 * 1000;
export function owner(session?: string): boolean {
  if (!session) return false;
  const hashed=digest(session);
  const now=Date.now();
  const row=get('SELECT last_seen FROM sessions WHERE token=? AND expires>?',hashed,now);
  if (!row || (row.last_seen!==null && row.last_seen < now-sessionIdleMs)) return false;
  if (row.last_seen===null || row.last_seen < now-60_000)
    run('UPDATE sessions SET last_seen=? WHERE token=? AND (last_seen IS NULL OR last_seen<?)',now,hashed,now-60_000);
  return true;
}
export function sessionRemaining(session?:string) {
  const row=session&&get('SELECT expires,last_seen FROM sessions WHERE token=?',digest(session));
  return row?Math.max(0,Math.min(row.expires,row.last_seen+sessionIdleMs)-Date.now()):0;
}
export const settingsRevision=()=>String(get("SELECT max(id) AS latest FROM owner_activity WHERE entity='settings'")?.latest??0);
export const settings = (): Record<string,string> => ({...defaults,...Object.fromEntries(all('SELECT key,value FROM settings').map(row => [row.key,row.value]))});
export const categories = () => all('SELECT * FROM categories ORDER BY rowid');
export const variants = (id: number) => all('SELECT * FROM variants WHERE product=? AND active=1 ORDER BY id',id);
export const stockRevision = (id: number) => digest(JSON.stringify(variants(id).map(row=>[row.id,row.size,row.stock])));
export const photos = (id: number) => all('SELECT id,alt,position,cover,source FROM photos WHERE product=? ORDER BY cover DESC, position,id',id);
export const localDay = (date = new Date()) => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(date);
export const money = (paise: number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2,minimumFractionDigits:0}).format(paise/100);
export const phoneLink = (phone: string) => 'tel:+' + (phone.replace(/\D/g,'').replace(/^0/,'').length === 10 ? '91' : '') + phone.replace(/\D/g,'').replace(/^0/,'');
export const photoUrl = (photo: {id:number,source?:string|null}) => photo.source || '/api/photo/'+photo.id;
export const photoThumb = (photo: {id:number,source?:string|null}) => photo.source || '/api/photo/'+photo.id+'/thumb';
export function instagramLink(value: string): string | null {
  const url = URL.parse(value);
  if (!url || url.protocol !== 'https:' || !['instagram.com','www.instagram.com'].includes(url.hostname) ||
      url.username || url.password || url.port ||
      !/^\/[a-z0-9_](?:[a-z0-9._]{0,28}[a-z0-9_])?\/?$/i.test(url.pathname) ||
      url.pathname.includes('..')) return null;
  // Keep share parameters and fragments out of the public footer.
  return url.origin+url.pathname;
}

export function recordStock(variant: number, previous: number, quantity: number, reason: string, reference: string | null = null) {
  if (quantity!==previous) run('INSERT INTO stock_movements(variant,delta,quantity,reason,reference,recorded) VALUES (?,?,?,?,?,?)',
    variant,quantity-previous,quantity,reason,reference,new Date().toISOString());
}

export function orderAdjustments(id: number) {
  return all(`SELECT a.*,i.name,i.size FROM order_adjustments a
    JOIN order_items i ON i.order_id=a.order_id AND i.line_key=a.line_key
    WHERE a.order_id=? ORDER BY a.id`,id);
}

export function applyStock(variant: number, delta: number, reason: string, order: number) {
  const row=get('SELECT stock FROM variants WHERE id=?',variant);
  if (!row || row.stock+delta<0) return false;
  run('UPDATE variants SET stock=? WHERE id=?',row.stock+delta,variant);
  recordStock(variant,row.stock,row.stock+delta,reason,String(order));
  return true;
}

export function recordOwnerActivity(action:string, entity:string, id:number) {
  run('INSERT INTO owner_activity(actor,action,entity,object_id,recorded) VALUES (1,?,?,?,?)',
    action,entity,id,new Date().toISOString());
}
