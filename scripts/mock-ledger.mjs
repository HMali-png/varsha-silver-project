// Synthetic protocol only. No network endpoint, shop database or provider credentials.
import { DatabaseSync } from 'node:sqlite';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const identifier=value=>typeof value==='string' && /^[a-z0-9-]{1,64}$/.test(value);

export function mockLedger(key, order, total) {
  if (!Buffer.isBuffer(key) || key.length<32 || !identifier(order) || !Number.isSafeInteger(total) || total<=0)
    throw new Error('Invalid mock setup');
  const db=new DatabaseSync(':memory:');
  db.exec('CREATE TABLE events (event TEXT PRIMARY KEY, txn TEXT UNIQUE, kind TEXT, amount INTEGER, fingerprint TEXT) STRICT');
  const summary=()=>({...db.prepare(`SELECT coalesce(sum(amount) FILTER (WHERE kind='capture'),0) AS paid,
    coalesce(sum(amount) FILTER (WHERE kind='refund'),0) AS refunded FROM events`).get()});
  function eventFingerprint(e){
    const fields=['mode','order','currency','event','txn','kind','amount'];
    if(e?.kind==='refund') fields.push('parent');
    if (e?.mode!=='mock' || e.order!==order || e.currency!=='INR' ||
        ![e.event,e.txn].every(identifier) || !fields.every(field=>Object.hasOwn(e,field)) ||
        Object.keys(e).length!==fields.length ||
        !Number.isSafeInteger(e.amount) || e.amount<=0) throw new Error('Unexpected event');
    return createHash('sha256').update(JSON.stringify(fields.map(field=>e[field]))).digest('hex');
  }
  function accept(raw,signature) {
    if (!Buffer.isBuffer(raw) || raw.length>4096 || typeof signature!=='string' || !/^[a-f0-9]{64}$/.test(signature)
      || !timingSafeEqual(createHmac('sha256',key).update(raw).digest(),Buffer.from(signature,'hex')))
      throw new Error('Invalid signature');
    const e=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
    const fingerprint=eventFingerprint(e);
    db.exec('BEGIN IMMEDIATE');
    try {
      const old=db.prepare('SELECT fingerprint FROM events WHERE event=? OR txn=?').get(e.event,e.txn);
      if (old && old.fingerprint!==fingerprint) throw new Error('Conflicting replay');
      if (!old) {
        const {paid,refunded}=summary();
        const capture=db.prepare("SELECT txn FROM events WHERE kind='capture'").get();
        const ended=db.prepare("SELECT 1 FROM events WHERE kind IN ('failed','cancelled')").get();
        const terminal=['failed','cancelled'].includes(e.kind);
        const ok=ended ? false : terminal ? !capture && e.amount===total :
          e.kind==='capture' ? !capture && e.amount===total :
          e.kind==='refund' && capture && e.parent===capture.txn && e.amount<=paid-refunded;
        if (!ok) throw new Error('Unreconciled amount or transaction');
        db.prepare('INSERT INTO events VALUES (?,?,?,?,?)').run(e.event,e.txn,e.kind,e.amount,fingerprint);
      }
      db.exec('COMMIT');
      return old?'duplicate':'recorded';
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  function status(){
    const {paid,refunded}=summary();
    if(refunded) return paid===refunded?'refunded':'partially-refunded';
    return db.prepare("SELECT kind FROM events WHERE kind<>'refund'").get()?.kind??'pending';
  }
  function reconcile(statement){
    const rows=db.prepare('SELECT txn,fingerprint FROM events ORDER BY txn').all();
    const expected=new Map(rows.map(row=>[row.txn,row]));
    const conflicts=[];
    if(!Array.isArray(statement)) throw new Error('Invalid mock statement');
    for(const entry of statement){
      if(!identifier(entry?.txn)) throw new Error('Invalid mock reference');
      const row=expected.get(entry.txn);
      let fingerprint;
      try {fingerprint=eventFingerprint(entry);}
      catch {fingerprint=null;}
      if(!row||fingerprint!==row.fingerprint) conflicts.push(entry.txn);
      expected.delete(entry.txn);
    }
    return {matched:!conflicts.length&&!expected.size,missing:[...expected.keys()],conflicts};
  }
  return {accept,summary,status,reconcile,close:()=>db.close()};
}
