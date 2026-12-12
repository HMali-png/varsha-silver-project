// Synthetic protocol only. No network endpoint, shop database or provider credentials.
import { DatabaseSync } from 'node:sqlite';
import { createHmac, timingSafeEqual } from 'node:crypto';

export function mockLedger(key, order, total) {
  if (!Buffer.isBuffer(key) || key.length<32 || !Number.isSafeInteger(total) || total<=0)
    throw new Error('Invalid mock setup');
  const db=new DatabaseSync(':memory:');
  db.exec('CREATE TABLE events (event TEXT PRIMARY KEY, txn TEXT UNIQUE, kind TEXT, amount INTEGER, payload TEXT) STRICT');
  const summary=()=>({...db.prepare(`SELECT coalesce(sum(amount) FILTER (WHERE kind='capture'),0) AS paid,
    coalesce(sum(amount) FILTER (WHERE kind='refund'),0) AS refunded FROM events`).get()});
  function accept(raw,signature) {
    if (!Buffer.isBuffer(raw) || raw.length>4096 || typeof signature!=='string' || !/^[a-f0-9]{64}$/.test(signature)
      || !timingSafeEqual(createHmac('sha256',key).update(raw).digest(),Buffer.from(signature,'hex')))
      throw new Error('Invalid signature');
    const payload=raw.toString('utf8');
    const e=JSON.parse(payload);
    if (e?.mode!=='mock' || e.order!==order || e.currency!=='INR' ||
        ![e.event,e.txn].every(v=>typeof v==='string' && /^[a-z0-9-]{1,64}$/.test(v)) ||
        !Number.isSafeInteger(e.amount) || e.amount<=0) throw new Error('Unexpected event');
    db.exec('BEGIN IMMEDIATE');
    try {
      const old=db.prepare('SELECT payload FROM events WHERE event=? OR txn=?').get(e.event,e.txn);
      if (old && old.payload!==payload) throw new Error('Conflicting replay');
      if (!old) {
        const {paid,refunded}=summary();
        const capture=db.prepare("SELECT txn FROM events WHERE kind='capture'").get();
        const ended=db.prepare("SELECT 1 FROM events WHERE kind IN ('failed','cancelled')").get();
        const terminal=['failed','cancelled'].includes(e.kind);
        const ok=ended ? false : terminal ? !capture && e.amount===total :
          e.kind==='capture' ? !capture && e.amount===total :
          e.kind==='refund' && capture && e.parent===capture.txn && e.amount<=paid-refunded;
        if (!ok) throw new Error('Unreconciled amount or transaction');
        db.prepare('INSERT INTO events VALUES (?,?,?,?,?)').run(e.event,e.txn,e.kind,e.amount,payload);
      }
      db.exec('COMMIT');
      return old?'duplicate':'recorded';
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  const status=()=>db.prepare("SELECT kind FROM events WHERE kind<>'refund'").get()?.kind??'pending';
  return {accept,summary,status,close:()=>db.close()};
}
