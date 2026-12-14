import {overlapsStorage} from '../lib/storage-paths.mjs';
import { randomBytes } from 'node:crypto';
import { encryptSecret, generateTotpSecret, matchedStep, recoveryHash } from '../lib/totp.mjs';
import { existsSync, readdirSync, renameSync, statSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { DatabaseSync, backup } from 'node:sqlite';

import {privateFolder} from './backup-schedule.mjs';
import { catalogue, defaults } from '../lib/catalogue.mjs';

const [command, arg] = process.argv.slice(2);
if(command==='mobile'){
  const {mobile}=await import('./mobile-admin.mjs');
  await mobile(arg);
} else if (command==='backup-auto'||command==='backup') {
  await saveBackup();
} else {
  const { migrate, get, run, transaction, slugify, passwordHash, verify }=await import('../lib/db.mjs');
  migrate();
  if (command === 'seed') {
    transaction(() => {
      for (const [key,value] of Object.entries(defaults))
        run('INSERT OR IGNORE INTO settings VALUES (?,?)', key, value);
      const alreadySeeded = get("SELECT value FROM settings WHERE key='seeded'");
      const photoSeeded = get("SELECT value FROM settings WHERE key='seeded_photos'");
      let photoIndex = 0;
      for (const [category,names] of Object.entries(catalogue)) {
        const slug = slugify(category);
        run('INSERT OR IGNORE INTO categories VALUES (?,?)', slug, category);
        names.forEach((name,index) => {
          const existing = get('SELECT id,name,is_sample FROM products WHERE slug=?',slugify(name));
          const { lastInsertRowid } = alreadySeeded || existing ? {lastInsertRowid:existing?.id} : run('INSERT INTO products(slug,name,category,price,description,status,featured,bestseller,is_sample) VALUES (?,?,?,?,?,?,?,?,1)',
            slugify(name),name,slug, (899+index*350)*100, name+'. Part of the Varsha Silver sample catalogue.', 'published', Number(index===0), Number(index===1));
          if (!alreadySeeded && !existing) for (const size of category === 'Rings' ? ['12','14','16'] : ['Standard'])
            run('INSERT INTO variants(product,size,stock) VALUES (?,?,?)',lastInsertRowid,size,8-index);
          if (!photoSeeded && lastInsertRowid && (!existing || (existing.is_sample===1 && existing.name===name)) && !get('SELECT 1 FROM photos WHERE product=?',lastInsertRowid))
            run('INSERT INTO photos(product,alt,position,cover,source) VALUES (?,?,0,1,?)',lastInsertRowid,name+' on a warm ivory backdrop','/catalogue/'+photoIndex+'.jpg');
          photoIndex++;
        });
      }
      run("INSERT OR IGNORE INTO settings VALUES ('seeded','1'),('seeded_photos','1')");
    });
  } else if (command === 'recover-owner') {
    // Local host operator only. Keep the account identity and any existing second factor.
    const password=process.env.OWNER_NEW_PASSWORD;
    const email=arg?.trim().toLowerCase();
    if (!email || !password || password.trim().length<14 || password.length>128)
      throw new Error('Supply the existing owner email and a new password of 14 to 128 characters.');
    transaction(()=>{
      const account=get('SELECT email,password FROM owners WHERE id=1');
      if (!account || account.email!==email || verify(password,account.password))
        throw new Error('Check the existing account and choose a different password.');
      run('UPDATE owners SET password=? WHERE id=1',passwordHash(password));
      run('DELETE FROM sessions');
      run('DELETE FROM login_attempts');
      run("INSERT INTO owner_activity(actor,action,entity,object_id,recorded) VALUES (1,'Local password recovery','owner',1,?)",new Date().toISOString());
    });
    console.log('Password replaced. Existing sessions revoked.');
  } else if (command === 'owner') {
    const email = arg?.trim().toLowerCase();
    const password = process.env.OWNER_PASSWORD;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 14 || password.length > 128)
      throw new Error('Supply an email and set OWNER_PASSWORD to 14â€“128 characters.');
    transaction(() => {
      run('INSERT INTO owners(id,email,password) VALUES (1,?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email,password=excluded.password',email,passwordHash(password));
      run('DELETE FROM sessions');
      run('DELETE FROM login_attempts');
      run("INSERT INTO owner_activity(actor,action,entity,object_id,recorded) VALUES (1,'Set owner credentials','owner',1,?)",new Date().toISOString());
    });
    console.log('Owner configured. Existing sessions have been revoked.');
  } else if (command === 'totp-secret') {
    console.log('Keep this setup secret private. In your authenticator add a time-based entry for Varsha Silver:');
    console.log(generateTotpSecret());
  } else if (command === 'totp-enable') {
    const owner = get('SELECT password,totp_secret FROM owners WHERE id=1');
    const password = process.env.OWNER_PASSWORD;
    if (!owner || !password || password.length>128 || !verify(password,owner.password))
      throw new Error('Supply the correct OWNER_PASSWORD for the current owner.');
    if (owner.totp_secret) throw new Error('2FA is already enabled. Preserve your recovery codes.');
    const secret=process.env.OWNER_TOTP_SECRET?.replace(/\s/g,'').toUpperCase() || '';
    const code=process.env.OWNER_TOTP_CODE || '';
    const step=matchedStep(secret,code);
    if (step===null) throw new Error('Confirm the authenticator code before enabling two-factor authentication.');
    const encrypted=encryptSecret(secret);
    const codes=Array.from({length:10},()=>randomBytes(12).toString('hex'));
    transaction(() => {
      if (get('SELECT totp_secret FROM owners WHERE id=1')?.totp_secret) throw new Error('Two-factor authentication was already enabled.');
      run('UPDATE owners SET totp_secret=?,totp_last_step=? WHERE id=1',encrypted,step);
      run('DELETE FROM recovery_codes');
      for (const code of codes) run('INSERT INTO recovery_codes(hash) VALUES (?)',recoveryHash(code));
      run("INSERT INTO owner_activity(actor,action,entity,object_id,recorded) VALUES (1,'Configure optional 2FA','owner',1,?)",new Date().toISOString());
      run('DELETE FROM sessions');
    });
    console.log('Save these one-use recovery codes in a private password manager. They are displayed only once:');
    for (const code of codes) console.log(code);
  } else if (command !== 'migrate') throw new Error('Choose migrate, seed, owner, recover-owner or backup.');
}

async function snapshot(target) {
  const demo=process.env.SHOP_CHECKOUT_MODE?.trim()==='demo';
  const source=demo?process.env.SHOP_DEMO_DB?.trim():process.env.SHOP_DB||'data/shop.sqlite';
  if (!source) throw new Error('Missing source database.');
  const business=process.env.SHOP_DB||'data/shop.sqlite';
  if (demo && overlapsStorage(source,business)) throw new Error('Demo backups require a separate demo database.');
  if (protectedPath(target)) throw new Error('Backup path overlaps database storage.');
  const db=new DatabaseSync(source,{readOnly:true,timeout:5000});
  try {
    for (const table of ['products','photos','orders','settings']) {
      if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(table))
        throw new Error('Backup requires an initialized shop database.');
    }
    await backup(db,target);
  } finally { db.close(); }
}

function protectedPath(path){
  return [process.env.SHOP_DB||'data/shop.sqlite',process.env.SHOP_DEMO_DB?.trim()]
    .some(file=>file && overlapsStorage(path,file));
}

async function saveBackup() {
  if(command==='backup'){
    if (!arg || existsSync(arg)) throw new Error('Supply a new backup path.');
    privateFolder(dirname(resolve(arg)));
    return snapshot(arg);
  }
  const folder=resolve(arg || process.env.SHOP_BACKUP_DIR || '');
  if (!(arg || process.env.SHOP_BACKUP_DIR) || !existsSync(folder) || !statSync(folder).isDirectory())
    throw new Error('Supply a dedicated existing backup directory.');
  privateFolder(folder);
  const keep=Number(process.env.SHOP_BACKUP_RETENTION || 30);
  if (!Number.isSafeInteger(keep) || keep<2 || keep>365) throw new Error('Backup retention must be between 2 and 365 snapshots.');
  const name='varsha-scheduled-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomBytes(4).toString('hex')+'.sqlite';
  const staging=join(folder,name+'.pending');
  const live=join(folder,name);
  await snapshot(staging);
  const copy=new DatabaseSync(staging);
  try {
    // Only the staged copy is converted so the snapshot is a self-contained file.
    if (copy.prepare('PRAGMA journal_mode=DELETE').get().journal_mode!=='delete')
      throw new Error('Could not finalize standalone snapshot.');
    if (copy.prepare('PRAGMA integrity_check').get().integrity_check!=='ok' || copy.prepare('PRAGMA foreign_key_check').all().length)
      throw new Error('Snapshot verification failed.');
  } finally {
    copy.close();
  }
  renameSync(staging,live);
  const verified=readdirSync(folder).filter(file=>/^varsha-scheduled-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z-[a-f0-9]{8}\.sqlite$/.test(file)).sort().reverse();
  for (const old of verified.slice(keep)) {
    const candidate=join(folder,old);
    if(!protectedPath(candidate)) unlinkSync(candidate);
  }
  console.log('Verified SQLite backup created.');
}
