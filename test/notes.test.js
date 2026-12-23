import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';

test('old notes keep their text after migrating', () => {
  // Build the database as it was before 003
  const dir = mkdtempSync(join(tmpdir(), 'mig-'));
  for (const f of ['001_init.sql', '002_notes.sql']) {
    copyFileSync(join('server/migrations', f), join(dir, f));
  }
  const db = openDb();
  migrate(db, dir);
  db.exec(`
    INSERT INTO users VALUES (1, 'A', 'a@x.in', 'admin', 'sales');
    INSERT INTO leads (id, name, email, message) VALUES (1, 'L', 'l@x.in', 'hi');
    INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'old note');
  `);

  migrate(db); // apply the remaining migrations

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'old note');
});