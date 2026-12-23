process.env.TZ = 'UTC'; // same clock as the live server

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb, migrate } from '../server/db.js';
import { runDigest } from '../server/lib/digest.js';

test('summary includes leads received just after midnight IST', async () => {
  const db = openDb();
  migrate(db);
  const add = db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES (?, 'a@x.in', 'hi', ?)");
  add.run('Day before', '2026-12-21T18:00:00.000Z'); // 21 Dec, 11:30 PM IST
  add.run('After midnight', '2026-12-21T19:00:00.000Z'); // 22 Dec, 12:30 AM IST

  const mailer = { send: async () => {} };
  const result = await runDigest(db, mailer, new Date('2026-12-23T03:30:00Z')); // 23 Dec, 9 AM IST

  assert.deepEqual(result.leads.map((l) => l.name), ['After midnight']);
});