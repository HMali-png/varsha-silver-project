import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';

// Fixed profiles only. Never take work factors from a database record.
const prefix='scrypt-v2:';
const profile={N:32768,r:8,p:3,maxmem:64*1024*1024};
export function passwordHash(password){
  const salt=randomBytes(16).toString('hex');
  return prefix+salt+':'+scryptSync(password,salt,64,profile).toString('hex');
}
export function verify(password,stored){
  if(typeof stored!=='string'||typeof password!=='string') return false;
  const current=stored.startsWith(prefix);
  const record=current?stored.slice(prefix.length):stored;
  if(!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(record)) return false;
  const [salt,digest]=record.split(':');
  const actual=scryptSync(password,salt,64,current?profile:{N:16384,r:8,p:1});
  return timingSafeEqual(actual,Buffer.from(digest,'hex'));
}
