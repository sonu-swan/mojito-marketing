import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('leads today is counted from the database, by IST day', async () => {
  const t = await startTestServer({ clock: () => new Date('2026-12-23T03:30:00Z') });
  const add = t.db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES ('L', 'a@x.in', 'hi', ?)");
  add.run('2026-12-22T18:00:00.000Z'); // yesterday, 11:30 PM IST
  add.run('2026-12-22T19:00:00.000Z'); // today, 12:30 AM IST

  const res = await t.request('/api/stats'); // this server did not receive these leads

    await t.close(); 
  assert.equal(res.body.leadsToday, 1);
});