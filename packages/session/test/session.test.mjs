import assert from 'node:assert/strict';
import test from 'node:test';
import { createSessions, sameOrigin } from '../dist/index.js';

const [one, two] = ['a'.repeat(32), 'b'.repeat(32)];
const header = (setCookie) => setCookie.split(';')[0];

test('a session goes out hardened and comes back', async () => {
  const sessions = createSessions({ secrets: [one] });
  const cookie = await sessions.create({ user: 'ada' });
  assert.match(cookie, /^__Host-session=.+; Path=\/; HttpOnly; SameSite=Lax; Secure$/);
  assert.equal((await sessions.read(`x=1; ${header(cookie)}`)).data.user, 'ada');
});

test('anything altered, foreign or expired is rejected', async () => {
  const sessions = createSessions({ secrets: [one] });
  const good = header(await sessions.create({ admin: false }));
  const [name, value] = good.split('=');
  const [payload, signature] = value.split('.');
  const forged = Buffer.from(JSON.stringify({ id: 'x', exp: 4e9, data: { admin: true } })).toString('base64url');
  for (const bad of [`${name}=${forged}.${signature}`, `${name}=${payload}.AAAA`, `${name}=${payload}`, `${good}.x`, `${name}=%%%.%%%`, '', undefined])
    assert.equal(await sessions.read(bad), null, String(bad));
  assert.equal(await createSessions({ secrets: [two] }).read(good), null);
  const expired = createSessions({ secrets: [one], maxAge: -1 });
  assert.equal(await expired.read(header(await expired.create({}))), null);
});

test('secrets rotate and sessions can be revoked', async () => {
  const old = header(await createSessions({ secrets: [one] }).create({}));
  const session = await createSessions({ secrets: [two, one] }).read(old);
  assert.ok(session);
  assert.equal(await createSessions({ secrets: [one], revoked: (id) => id === session.id }).read(old), null);
});

test('weak secrets and oversized data are refused', async () => {
  assert.throws(() => createSessions({ secrets: ['short'] }));
  await assert.rejects(createSessions({ secrets: [one] }).create({ big: 'x'.repeat(5000) }));
});

test('writes must come from the same origin', () => {
  const request = (method, origin) => new Request('https://app.test/x', { method, headers: origin ? { origin } : {} });
  assert.ok(sameOrigin(request('GET')));
  assert.ok(sameOrigin(request('POST', 'https://app.test')));
  assert.ok(!sameOrigin(request('POST', 'https://evil.test')));
  assert.ok(!sameOrigin(request('DELETE')));
});
