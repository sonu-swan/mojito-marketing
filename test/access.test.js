import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('sales manager cannot see or change accounts leads', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  const add = t.db.prepare("INSERT INTO leads (id, name, email, message, team) VALUES (?, 'L', 'a@x.in', 'hi', ?)");
  add.run(1, 'sales');
  add.run(2, 'accounts');

  const list = await t.request('/api/leads', { userId: 2 });
  const open = await t.request('/api/leads/2', { userId: 2 });
  const note = await t.request('/api/leads/2/notes', { method: 'POST', userId: 2, body: { text: 'x' } });
  await t.close();

  assert.deepEqual(list.body.map((l) => l.id), [1]);
  assert.equal(open.status, 404);
  assert.equal(note.status, 404);
});