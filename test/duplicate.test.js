import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('tapping Send more than once creates one lead and one email', async () => {
  const t = await startTestServer();
  const body = { name: 'A', email: 'a@x.in', message: 'hi', submission_id: 'same-id' };
  const send = () => t.request('/api/leads', { method: 'POST', body });

  await Promise.all([send(), send(), send()]);
  const leads = t.db.prepare('SELECT COUNT(*) AS n FROM leads').get().n;
  const emails = t.db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n;
  await t.close();

  assert.equal(leads, 1);
  assert.equal(emails, 1);
});