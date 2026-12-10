import { existsSync } from 'node:fs';
import { migrate, get, run, transaction, slugify, passwordHash, snapshot } from '../lib/db.mjs';
import { catalogue, defaults } from '../lib/catalogue.mjs';

const [command, arg] = process.argv.slice(2);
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
        const existing = get('SELECT id,name FROM products WHERE slug=?',slugify(name));
        const { lastInsertRowid } = alreadySeeded || existing ? {lastInsertRowid:existing?.id} : run('INSERT INTO products(slug,name,category,price,description,status,featured,bestseller) VALUES (?,?,?,?,?,?,?,?)',
          slugify(name),name,slug, (899+index*350)*100, name+'. Part of the Varsha Silver sample catalogue.', 'published', Number(index===0), Number(index===1));
        if (!alreadySeeded && !existing) for (const size of category === 'Rings' ? ['12','14','16'] : ['Standard'])
          run('INSERT INTO variants(product,size,stock) VALUES (?,?,?)',lastInsertRowid,size,8-index);
        if (!photoSeeded && lastInsertRowid && (!existing || existing.name===name) && !get('SELECT 1 FROM photos WHERE product=?',lastInsertRowid))
          run('INSERT INTO photos(product,alt,position,cover,source) VALUES (?,?,0,1,?)',lastInsertRowid,name+' on a warm ivory backdrop','/catalogue/'+photoIndex+'.jpg');
        photoIndex++;
      });
    }
    run("INSERT OR IGNORE INTO settings VALUES ('seeded','1'),('seeded_photos','1')");
  });
} else if (command === 'owner') {
  const email = arg?.trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 14 || password.length > 128)
    throw new Error('Supply an email and set OWNER_PASSWORD to 14–128 characters.');
  transaction(() => {
    run('INSERT INTO owners VALUES (1,?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email,password=excluded.password',email,passwordHash(password));
    run('DELETE FROM sessions');
    run('DELETE FROM login_attempts');
  });
  console.log('Owner configured. Existing sessions have been revoked.');
} else if (command === 'backup') {
  if (!arg || existsSync(arg)) throw new Error('Supply a new backup path.');
  await snapshot(arg);
} else if (command !== 'migrate') throw new Error('Choose migrate, seed, owner or backup.');

