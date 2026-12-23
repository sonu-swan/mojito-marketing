import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('lead list uses the same number of queries for any number of leads', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });
  const add = t.db.prepare("INSERT INTO leads (name, email, message, owner_id) VALUES ('L', 'a@x.in', 'hi', 1)");
  for (let i = 0; i < 20; i++) add.run();
  t.db.exec("INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'n')");

  let queries = 0;
  const prepare = t.db.prepare.bind(t.db);
  t.db.prepare = (sql) => { queries += 1; return prepare(sql); };
  const res = await t.request('/api/leads', { userId: 1 });
  await t.close();

  const first = res.body.find((l) => l.id === 1);
  assert.equal(first.owner_name, 'User 1');
  assert.equal(first.notes_count, 1);
  assert.equal(queries, 2); // one for the signed-in user, one for the list
});