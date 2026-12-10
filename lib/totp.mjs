import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function generateTotpSecret() {
  return randomBytes(20).toString('hex').match(/.{10}/g).map(group => {
    const value = BigInt('0x'+group);
    return Array.from({length:8},(_,index)=>alphabet[Number(value>>BigInt((7-index)*5)&31n)]).join('');
  }).join('');
}

function decodeBase32(secret) {
  if (!/^[A-Z2-7]{32}$/.test(secret)) throw new Error('Invalid authenticator secret.');
  return Buffer.from(secret.match(/.{8}/g).flatMap(group => {
    const value=[...group].reduce((number,letter)=>(number<<5n)|BigInt(alphabet.indexOf(letter)),0n);
    return Array.from({length:5},(_,index)=>Number(value>>BigInt((4-index)*8)&255n));
  }));
}

export function codeForStep(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hash=createHmac('sha1',decodeBase32(secret)).update(counter).digest();
  const offset=hash[hash.length-1]&15;
  return String((hash.readUInt32BE(offset)&0x7fffffff)%1_000_000).padStart(6,'0');
}

export function matchedStep(secret, code, now=Date.now()) {
  if (!/^\d{6}$/.test(code)) return null;
  const step=Math.floor(now/30_000);
  for (const candidate of [step,step-1,step+1]) {
    if (candidate>=0 && timingSafeEqual(Buffer.from(codeForStep(secret,candidate)),Buffer.from(code))) return candidate;
  }
  return null;
}

function encryptionKey() {
  const value=process.env.SHOP_TOTP_KEY;
  if (!value || !/^[a-f0-9]{64}$/i.test(value)) throw new Error('SHOP_TOTP_KEY must contain 32 random bytes encoded as hex.');
  return Buffer.from(value,'hex');
}

export function encryptSecret(secret) {
  decodeBase32(secret);
  const iv=randomBytes(12);
  const cipher=createCipheriv('aes-256-gcm',encryptionKey(),iv);
  const encrypted=Buffer.concat([cipher.update(secret,'utf8'),cipher.final()]);
  return [iv,cipher.getAuthTag(),encrypted].map(part=>part.toString('hex')).join(':');
}

export function decryptSecret(stored) {
  const [iv,tag,encrypted]=stored.split(':').map(value=>Buffer.from(value,'hex'));
  const decipher=createDecipheriv('aes-256-gcm',encryptionKey(),iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted),decipher.final()]).toString('utf8');
}

export const recoveryHash = code => createHash('sha256').update(code.trim().toLowerCase()).digest('hex');
