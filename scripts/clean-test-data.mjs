// Removes QA test submissions from the local database. Run: node scripts/clean-test-data.mjs
import Database from 'better-sqlite3';
import path from 'node:path';

const db = new Database(path.join(process.cwd(), 'data', 'gvc.db'));
const email = 'tester@example.org';
for (const table of ['volunteer_applications', 'partnership_inquiries', 'contact_messages', 'subscribers']) {
  db.prepare(`DELETE FROM ${table} WHERE email = ?`).run(email);
}
db.prepare('DELETE FROM outbox WHERE to_email = ?').run(email);
db.prepare("DELETE FROM audit_logs WHERE details LIKE '%CMS Test Page%' OR details LIKE '%Test Volunteer%' OR details LIKE '%Test Org%'").run();
db.prepare("DELETE FROM page_revisions WHERE page_id NOT IN (SELECT id FROM pages)").run();
console.log('Test data cleaned.');
db.close();
