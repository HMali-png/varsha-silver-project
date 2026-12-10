import { DatabaseSync, backup } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const businessDatabase = resolve(/*turbopackIgnore: true*/ process.env.SHOP_DB || 'data/shop.sqlite');
const demoDatabase = process.env.SHOP_DEMO_DB?.trim();
const demoEnabled = process.env.SHOP_CHECKOUT_MODE?.trim() === 'demo';
const resolvedDemo = demoDatabase ? resolve(/*turbopackIgnore: true*/ demoDatabase) : null;
if (demoEnabled && (!resolvedDemo || (process.platform === 'win32'
  ? resolvedDemo.toLowerCase() === businessDatabase.toLowerCase()
  : resolvedDemo === businessDatabase))) {
  throw new Error('Demo checkout requires a separate SHOP_DEMO_DB path.');
}
export const databasePath = demoEnabled ? resolvedDemo : businessDatabase;
mkdirSync(dirname(databasePath), { recursive: true });
export const db = new DatabaseSync(databasePath);
db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000');
export function transaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try { const result = fn(); db.exec('COMMIT'); return result; }
  catch (error) { db.exec('ROLLBACK'); throw error; }
}
export function migrate() {
  transaction(() => {
    const version = db.prepare('PRAGMA user_version').get().user_version;
    if (version < 1) db.exec(`
      CREATE TABLE owners (id INTEGER PRIMARY KEY CHECK(id=1), email TEXT UNIQUE, password TEXT NOT NULL);
      CREATE TABLE sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
      CREATE TABLE login_attempts (scope TEXT PRIMARY KEY, count INTEGER, until INTEGER);
      CREATE TABLE categories (slug TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE);
      CREATE TABLE products (id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
        category TEXT NOT NULL REFERENCES categories(slug), price INTEGER NOT NULL CHECK(price>0),
        description TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('draft','published','archived')),
        featured INTEGER NOT NULL, bestseller INTEGER NOT NULL);
      CREATE TABLE variants (id INTEGER PRIMARY KEY, product INTEGER NOT NULL REFERENCES products(id),
        size TEXT NOT NULL, stock INTEGER NOT NULL CHECK(stock>=0), UNIQUE(product,size));
      CREATE TABLE photos (id INTEGER PRIMARY KEY, product INTEGER NOT NULL REFERENCES products(id),
        alt TEXT NOT NULL, position INTEGER NOT NULL, cover INTEGER NOT NULL, image BLOB, source TEXT);
      CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE orders (id INTEGER PRIMARY KEY, number TEXT NOT NULL UNIQUE, secret TEXT NOT NULL UNIQUE,
        request TEXT NOT NULL UNIQUE, mode TEXT NOT NULL CHECK(mode IN ('demo','live')),
        placed TEXT NOT NULL, payment TEXT NOT NULL DEFAULT 'pending', fulfilment TEXT NOT NULL DEFAULT 'pending',
        customer TEXT NOT NULL, subtotal INTEGER NOT NULL, shipping INTEGER NOT NULL,
        courier TEXT NOT NULL DEFAULT '', tracking TEXT NOT NULL DEFAULT '');
      CREATE TABLE order_items (order_id INTEGER NOT NULL REFERENCES orders(id), variant INTEGER NOT NULL REFERENCES variants(id),
        name TEXT NOT NULL, size TEXT NOT NULL, quantity INTEGER NOT NULL, price INTEGER NOT NULL);
      CREATE INDEX orders_placed ON orders(placed);
      CREATE INDEX photos_product ON photos(product,position);
      PRAGMA user_version=1;
    `);
    if (version < 2) db.exec('ALTER TABLE variants ADD COLUMN active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)); PRAGMA user_version=2');
    if (version < 3) db.exec(`
      ALTER TABLE orders ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'demo'
        CHECK(payment_method IN ('demo','cod','online'));
      ALTER TABLE orders ADD COLUMN paid_at TEXT;
      UPDATE orders SET payment_method='cod' WHERE mode='live';
      PRAGMA user_version=3;
    `);
  });
}
export const get = (sql, ...args) => db.prepare(sql).get(...args);
export const all = (sql, ...args) => db.prepare(sql).all(...args);
export const run = (sql, ...args) => db.prepare(sql).run(...args);
export function passwordHash(password, salt = randomBytes(16).toString('hex')) {
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}
export function verify(password, stored) {
  return timingSafeEqual(Buffer.from(passwordHash(password, stored.split(':')[0])), Buffer.from(stored));
}
export const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export async function snapshot(path) { await backup(db, path); }
