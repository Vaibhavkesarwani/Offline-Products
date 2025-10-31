import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('offline-products.db');

export function initDb() {
  db.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS products (
      _id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT,
      imageUrl TEXT,
      isDeleted INTEGER DEFAULT 0,
      updatedAt TEXT
    );
  `);
}

export async function upsertProduct(p) {
  db.runSync(
    `INSERT INTO products (_id, name, price, description, imageUrl, isDeleted, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(_id) DO UPDATE SET
       name=excluded.name,
       price=excluded.price,
       description=excluded.description,
       imageUrl=excluded.imageUrl,
       isDeleted=excluded.isDeleted,
       updatedAt=excluded.updatedAt`,
    [String(p._id), p.name, p.price, p.description || '', p.imageUrl || '', p.isDeleted ? 1 : 0, p.updatedAt]
  );
}

export async function markDeleted(id) {
  db.runSync(`UPDATE products SET isDeleted=1 WHERE _id=?`, [String(id)]);
}

export async function removeDownloadedProduct(id) {
  db.runSync(`DELETE FROM products WHERE _id=?`, [String(id)]);
}

export async function getDownloadedProducts() {
  const rs = db.getAllSync(`SELECT * FROM products WHERE isDeleted=0 ORDER BY datetime(updatedAt) DESC`);
  return rs.map((r) => ({ ...r, price: Number(r.price) }));
}

export async function isDownloaded(id) {
  const rs = db.getFirstSync(`SELECT _id FROM products WHERE _id=?`, [String(id)]);
  return !!rs;
}
