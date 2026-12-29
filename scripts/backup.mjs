// Creates a consistent backup of the GVC SQLite database.
// Run: node scripts/backup.mjs
// Backups are written to backups/gvc-YYYY-MM-DD-HHMMSS.db
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dbPath = process.env.GVC_DB_PATH || path.join(process.cwd(), 'data', 'gvc.db');
if (!fs.existsSync(dbPath)) {
  console.error('Database not found at', dbPath);
  process.exit(1);
}
const dir = path.join(process.cwd(), 'backups');
fs.mkdirSync(dir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
const dest = path.join(dir, `gvc-${stamp}.db`);

const db = new Database(dbPath, { readonly: true });
await db.backup(dest);
db.close();

const stats = fs.statSync(dest);
console.log(`Backup created: ${dest} (${(stats.size / 1024).toFixed(1)} KB)`);
console.log('Keep backups off-site (encrypted cloud storage) and test restores regularly.');
console.log('To restore: stop the server, copy the backup to data/gvc.db, then start the server.');
console.log('Uploaded media lives in public/uploads (runtime uploads) and data/private-cv (CV files) — back these up too.');
