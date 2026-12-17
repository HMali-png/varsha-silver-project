import { DatabaseSync, backup } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { assertPrivateStorage, overlapsStorage } from './storage-paths.mjs';
import { dirname, resolve } from 'node:path';
export {passwordHash,verify} from './password.mjs';

import { catalogue, defaults } from './catalogue.mjs';

const preview = process.env.VERCEL === '1';
const businessDatabase = resolve(/*turbopackIgnore: true*/ process.env.SHOP_DB || 'data/shop.sqlite');
const demoDatabase = process.env.SHOP_DEMO_DB?.trim();
const demoEnabled = !preview && process.env.SHOP_CHECKOUT_MODE?.trim() === 'demo';
const resolvedDemo = demoDatabase ? resolve(/*turbopackIgnore: true*/ demoDatabase) : null;
if (demoEnabled && (!resolvedDemo || overlapsStorage(resolvedDemo,businessDatabase))) {
  throw new Error('Demo checkout requires a separate SHOP_DEMO_DB path.');
}
export const databasePath = preview ? ":memory:" : demoEnabled ? resolvedDemo : businessDatabase;
if (!preview) {
  assertPrivateStorage(databasePath);
  mkdirSync(dirname(databasePath), { recursive: true });
}
export const db = new DatabaseSync(databasePath,{timeout:5000});
function supportedVersion(){
  const version=db.prepare('PRAGMA user_version').get().user_version;
  if(version<0 || version>24) throw new Error('Unsupported shop database version. Use the matching application release.');
  return version;
}
supportedVersion();
db.exec('PRAGMA synchronous=FULL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000');
// Concurrent first opens can return SQLITE_BUSY immediately during the WAL transition.
const deadline=performance.now()+5000;
for (let delay=10;;delay=Math.min(delay*2,200)) {
  try {
    db.exec('PRAGMA journal_mode=WAL');
    break;
  } catch (error) {
    if (error.errcode!==5 || performance.now()+delay>=deadline) throw error;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,delay);
  }
}
export function transaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try { const result = fn(); db.exec('COMMIT'); return result; }
  catch (error) { db.exec('ROLLBACK'); throw error; }
}
let previewReady = false;
export function migrate() {
  if (previewReady) return;
  transaction(() => {
    const version = supportedVersion();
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
    if (version < 4) db.exec(`
      ALTER TABLE products ADD COLUMN creation_request TEXT;
      CREATE UNIQUE INDEX products_creation_request ON products(creation_request) WHERE creation_request IS NOT NULL;
      PRAGMA user_version=4;
    `);
    if (version < 5) db.exec(`
      ALTER TABLE products ADD COLUMN is_sample INTEGER NOT NULL DEFAULT 0 CHECK(is_sample IN (0,1));
      UPDATE products SET is_sample=1 WHERE id IN
        (SELECT product FROM photos WHERE source GLOB '/catalogue/[0-9]*.jpg');
      PRAGMA user_version=5;
    `);
    if (version < 6) db.exec(`
      ALTER TABLE products ADD COLUMN sku TEXT GENERATED ALWAYS AS ('VS-' || printf('%08d',id)) VIRTUAL;
      CREATE UNIQUE INDEX products_sku ON products(sku);
      ALTER TABLE products ADD COLUMN pricing TEXT;
      ALTER TABLE products ADD COLUMN hallmark TEXT NOT NULL DEFAULT '';
      ALTER TABLE products ADD COLUMN gross_weight INTEGER;
      ALTER TABLE products ADD COLUMN net_weight INTEGER;
      ALTER TABLE products ADD COLUMN purity INTEGER;
      CREATE TABLE silver_rates (id INTEGER PRIMARY KEY, rate INTEGER NOT NULL CHECK(rate>0), updated TEXT NOT NULL);
      CREATE TABLE price_history (id INTEGER PRIMARY KEY, product INTEGER NOT NULL REFERENCES products(id),
        old_price INTEGER NOT NULL, new_price INTEGER NOT NULL, reason TEXT NOT NULL, updated TEXT NOT NULL);
      CREATE INDEX price_history_product ON price_history(product,id);
      PRAGMA user_version=6;
    `);
    if (version < 7) db.exec(`
      ALTER TABLE products ADD COLUMN minimum_stock INTEGER NOT NULL DEFAULT 3 CHECK(minimum_stock>=0);
      CREATE TABLE stock_movements (id INTEGER PRIMARY KEY, variant INTEGER NOT NULL REFERENCES variants(id),
        delta INTEGER NOT NULL CHECK(delta<>0), quantity INTEGER NOT NULL CHECK(quantity>=0),
        reason TEXT NOT NULL, reference TEXT, recorded TEXT NOT NULL);
      CREATE INDEX stock_movements_variant ON stock_movements(variant,id);
      PRAGMA user_version=7;
    `);
    if (version < 8) db.exec(`
      ALTER TABLE sessions ADD COLUMN last_seen INTEGER;
      CREATE TABLE login_history (id INTEGER PRIMARY KEY, recorded TEXT NOT NULL,
        result TEXT NOT NULL CHECK(result IN ('success','failed','rate-limited')));
      PRAGMA user_version=8;
    `);
    if (version < 9) db.exec(`
      ALTER TABLE owners ADD COLUMN totp_secret TEXT;
      ALTER TABLE owners ADD COLUMN totp_last_step INTEGER;
      CREATE TABLE recovery_codes (hash TEXT PRIMARY KEY);
      PRAGMA user_version=9;
    `);
    if (version < 10) db.exec(`
      ALTER TABLE orders ADD COLUMN delivered_at TEXT;
      ALTER TABLE order_items ADD COLUMN line_key INTEGER;
      UPDATE order_items SET line_key=rowid;
      CREATE UNIQUE INDEX order_items_line_key ON order_items(order_id,line_key);
      CREATE TABLE order_adjustments (
        id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, line_key INTEGER NOT NULL,
        request TEXT NOT NULL UNIQUE, kind TEXT NOT NULL CHECK(kind IN ('cancel','return','exchange')),
        quantity INTEGER NOT NULL CHECK(quantity>0), amount INTEGER NOT NULL CHECK(amount>=0),
        reason TEXT NOT NULL, received_stock INTEGER NOT NULL CHECK(received_stock IN (0,1)),
        replacement INTEGER REFERENCES variants(id), created TEXT NOT NULL,
        refunded_at TEXT, refund_reference TEXT,
        FOREIGN KEY(order_id,line_key) REFERENCES order_items(order_id,line_key)
      );
      PRAGMA user_version=10;
    `);
    if (version < 11) db.exec(`
      ALTER TABLE products ADD COLUMN collection TEXT CHECK(collection IN ('festival','wedding','gifts'));
      CREATE INDEX products_collection ON products(collection,status) WHERE collection IS NOT NULL;
      PRAGMA user_version=11;
    `);
    if (version < 12) db.exec(`
      ALTER TABLE orders ADD COLUMN delivery_method TEXT NOT NULL DEFAULT 'shipping'
        CHECK(delivery_method IN ('shipping','pickup'));
      PRAGMA user_version=12;
    `);
    if (version < 13) db.exec(`
      ALTER TABLE products ADD COLUMN purchase_cost INTEGER CHECK(purchase_cost>=0);
      ALTER TABLE products ADD COLUMN storage_location TEXT NOT NULL DEFAULT '';
      CREATE TABLE suppliers (id INTEGER PRIMARY KEY,name TEXT NOT NULL COLLATE NOCASE UNIQUE,contact TEXT NOT NULL DEFAULT '');
      ALTER TABLE products ADD COLUMN supplier_id INTEGER REFERENCES suppliers(id);
      PRAGMA user_version=13;
    `);
    if (version < 14) db.exec('ALTER TABLE photos ADD COLUMN thumbnail BLOB; PRAGMA user_version=14');
    if (version < 15) db.exec(`
      CREATE TABLE stock_purchases (
        id INTEGER PRIMARY KEY, supplier INTEGER NOT NULL REFERENCES suppliers(id),
        variant INTEGER NOT NULL REFERENCES variants(id), request TEXT NOT NULL UNIQUE,
        quantity INTEGER NOT NULL CHECK(quantity>0), unit_cost INTEGER NOT NULL CHECK(unit_cost>=0),
        reference TEXT NOT NULL, recorded TEXT NOT NULL
      );
      CREATE INDEX stock_purchases_recorded ON stock_purchases(recorded);
      CREATE INDEX stock_purchases_supplier ON stock_purchases(supplier,id);
      PRAGMA user_version=15;
    `);
    if (version < 16) db.exec(`
      CREATE TABLE product_videos (product INTEGER PRIMARY KEY REFERENCES products(id), clip BLOB NOT NULL);
      PRAGMA user_version=16;
    `);
    if (version < 17) db.exec(`
      CREATE TABLE owner_activity (
        id INTEGER PRIMARY KEY, actor INTEGER NOT NULL CHECK(actor=1), action TEXT NOT NULL,
        entity TEXT NOT NULL, object_id INTEGER NOT NULL, recorded TEXT NOT NULL
      );
      PRAGMA user_version=17;
    `);
    if (version < 18) db.exec(`
      CREATE TABLE privacy_requests (
        id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id),
        kind TEXT NOT NULL CHECK(kind IN ('access','correction','erasure')),
        status TEXT NOT NULL CHECK(status IN ('pending','resolved')),
        created TEXT NOT NULL, resolved TEXT
      );
      CREATE UNIQUE INDEX privacy_request_pending ON privacy_requests(order_id,kind) WHERE status='pending';
      PRAGMA user_version=18;
    `);
    if (version < 19) db.exec(`
      ALTER TABLE products ADD COLUMN specifications TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(specifications));
      PRAGMA user_version=19;
    `);
    if (version < 20) db.exec(`
      CREATE TABLE product_certificates (
        product INTEGER PRIMARY KEY REFERENCES products(id), image BLOB NOT NULL,
        shared INTEGER NOT NULL DEFAULT 0 CHECK(shared IN (0,1))
      );
      PRAGMA user_version=20;
    `);
    if (version < 21) db.exec(`
      ALTER TABLE order_items ADD COLUMN unit_cost INTEGER CHECK(unit_cost>=0);
      ALTER TABLE order_items ADD COLUMN tax_basis_points INTEGER CHECK(tax_basis_points>=0);
      CREATE TABLE report_expenses (
        start_day TEXT NOT NULL, end_day TEXT NOT NULL, amount INTEGER NOT NULL CHECK(amount>=0),
        recorded TEXT NOT NULL, PRIMARY KEY(start_day,end_day)
      );
      CREATE TABLE order_notes (
        id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id),
        body TEXT NOT NULL, recorded TEXT NOT NULL, request TEXT UNIQUE NOT NULL
      );
      CREATE INDEX notes_by_order ON order_notes(order_id,id);
      PRAGMA user_version=21;
    `);
    if (version < 22) db.exec(`
      CREATE INDEX adjustments_by_line ON order_adjustments(order_id,line_key,kind);
      CREATE INDEX adjustments_by_refund ON order_adjustments(refunded_at) WHERE refunded_at IS NOT NULL;
      CREATE INDEX orders_by_payment_date ON orders(mode,payment,paid_at);
      CREATE INDEX owner_activity_by_object ON owner_activity(entity,object_id,id);
      CREATE INDEX movements_by_date ON stock_movements(recorded,id);
      CREATE INDEX movements_by_reference ON stock_movements(reference) WHERE reference IS NOT NULL;
      PRAGMA user_version=22;
    `);
    if (version < 23) db.exec(`
      CREATE TABLE additional_product_videos (
        product INTEGER NOT NULL REFERENCES products(id),
        slot INTEGER NOT NULL CHECK(slot BETWEEN 2 AND 6),
        clip BLOB NOT NULL, PRIMARY KEY(product,slot)
      ) WITHOUT ROWID;
      CREATE VIEW video_gallery AS
        SELECT product,1 AS slot,clip FROM product_videos
        UNION ALL SELECT product,slot,clip FROM additional_product_videos;
      PRAGMA user_version=23;
    `);
    if(version<24) db.exec(`
      CREATE TABLE shipment_records(
        order_id INTEGER PRIMARY KEY REFERENCES orders(id), carrier TEXT NOT NULL,
        waybill TEXT NOT NULL, declared INTEGER NOT NULL CHECK(declared>0),
        insured INTEGER NOT NULL CHECK(insured>=declared), evidence TEXT NOT NULL,
        expense INTEGER NOT NULL CHECK(expense>=0), recorded TEXT NOT NULL,
        UNIQUE(carrier,waybill)
      );
      CREATE TABLE sandbox_links(
        order_id INTEGER PRIMARY KEY REFERENCES orders(id), provider_id TEXT UNIQUE,
        amount INTEGER NOT NULL CHECK(amount>0), payment_id TEXT UNIQUE, verified_at TEXT
      );
      PRAGMA user_version=24;
    `);
  });
  if (preview) {
    seedCatalogue();
    db.exec('PRAGMA query_only=ON');
    previewReady = true;
  }
}

export function seedCatalogue() {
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
}
export const get = (sql, ...args) => db.prepare(sql).get(...args);
export const all = (sql, ...args) => db.prepare(sql).all(...args);
export const run = (sql, ...args) => db.prepare(sql).run(...args);
export const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export async function snapshot(path) { await backup(db, path); }
