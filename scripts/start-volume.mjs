import { statSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const env = process.env;
const volume = env.RAILWAY_VOLUME_MOUNT_PATH;
if (env.VERCEL || !volume || !isAbsolute(volume) || !statSync(volume).isDirectory()) {
  throw new Error('Mount a private Railway volume before starting the store.');
}
const site = new URL(env.SHOP_ORIGIN || 'https://' + (env.RAILWAY_PUBLIC_DOMAIN || ''));
if (site.protocol !== 'https:' || site.href !== site.origin + '/') {
  throw new Error('Configure the public HTTPS origin.');
}
env.SHOP_ORIGIN = site.origin;
env.SHOP_DB = join(volume, 'shop.sqlite');
env.SHOP_CHECKOUT_MODE ||= 'disabled';
if (!['disabled', 'cod'].includes(env.SHOP_CHECKOUT_MODE) || env.SHOP_LOCAL_MODE) {
  throw new Error('Invalid public shop mode.');
}
process.umask(0o077);
const { db, migrate, get, run, seedCatalogue } = await import('../lib/db.mjs');
migrate();
if (!get('SELECT id FROM owners WHERE id=1')) {
  // Provision once from private service variables. Never reset a changed password on restart.
  const email = env.SHOP_OWNER_EMAIL?.trim().toLowerCase();
  const hash = env.SHOP_OWNER_HASH || '';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^(scrypt-v2:)?[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash)) {
    throw new Error('Restore the shop backup or provision the initial owner.');
  }
  if (!get('SELECT id FROM products LIMIT 1') && env.SHOP_CHECKOUT_MODE === 'disabled') {
    seedCatalogue();
  }
  run('INSERT INTO owners(id,email,password) VALUES (1,?,?)', email, hash);
}
if (get('SELECT totp_secret FROM owners WHERE id=1').totp_secret && !/^[a-f0-9]{64}$/i.test(env.SHOP_TOTP_KEY || '')) {
  throw new Error('Restore the private second-factor key before startup.');
}
db.close();
delete env.SHOP_OWNER_EMAIL;
delete env.SHOP_OWNER_HASH;
const cli = new URL('../node_modules/next/dist/bin/next', import.meta.url);
const host = env.RAILWAY_ENVIRONMENT_ID ? '0.0.0.0' : '127.0.0.1';
process.argv = [process.execPath, fileURLToPath(cli), 'start', '--hostname', host, '--port', env.PORT || '3000'];
await import(cli);
