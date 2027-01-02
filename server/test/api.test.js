// Integration tests against the real Express app + MongoDB on an ephemeral port.
// Run from server/: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import app from '../src/app.js';

dotenv.config({ path: new URL('../../.env', import.meta.url) });

const prefix = `test_${Date.now()}_`;
let server;
let base;
let alice;
let bob;

const call = async (method, path, body, token) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, data: await response.json() };
};

const register = async (name, profile) => {
  const response = await call('POST', '/auth/register', {
    name, email: `${prefix}${name.toLowerCase()}@example.com`, password: 'secret123',
  });
  assert.equal(response.status, 201);
  const { user, token } = response.data.data;
  const updated = await call('PUT', '/profile/me', profile, token);
  assert.equal(updated.status, 200);
  return { ...user, token };
};

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;

  alice = await register('Alice', {
    headline: 'Python backend developer',
    location: 'Hyderabad',
    availability: 'Weekends',
    skillsOffered: [{ name: 'Python', level: 'Advanced' }],
    skillsWanted: [{ name: 'UI/UX Design', level: 'Intermediate' }],
  });
  bob = await register('Bob', {
    headline: 'Product designer',
    location: 'Pune',
    availability: 'Weekends',
    skillsOffered: [{ name: 'UI/UX Design', level: 'Expert' }],
    skillsWanted: [{ name: 'Python', level: 'Beginner' }],
  });
});

after(async () => {
  if (process.env.MONGODB_URI && mongoose.connection.readyState === 1) {
    const users = await mongoose.connection.db.collection('users')
      .find({ email: new RegExp(`^${prefix}`) }, { projection: { _id: 1 } }).toArray();
    const ids = users.map((u) => u._id);
    if (ids.length > 0) {
      await mongoose.connection.db.collection('exchanges')
        .deleteMany({ $or: [{ sender: { $in: ids } }, { receiver: { $in: ids } }] });
      await mongoose.connection.db.collection('messages')
        .deleteMany({ $or: [{ sender: { $in: ids } }, { receiver: { $in: ids } }] });
      await mongoose.connection.db.collection('users').deleteMany({ _id: { $in: ids } });
    }
  }
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
});

test('health endpoint reports connected database', async () => {
  const res = await call('GET', '/health');
  assert.equal(res.status, 200);
  assert.equal(res.data.data.database, 'connected');
});

test('auth: duplicate email, bad password, me and missing token', async () => {
  const dup = await call('POST', '/auth/register', {
    name: 'Clone', email: `${prefix}alice@example.com`, password: 'secret123',
  });
  assert.equal(dup.status, 409);

  const badLogin = await call('POST', '/auth/login', {
    email: `${prefix}alice@example.com`, password: 'wrong',
  });
  assert.equal(badLogin.status, 401);

  const me = await call('GET', '/auth/me', null, alice.token);
  assert.equal(me.status, 200);
  assert.equal(me.data.data.user.email, `${prefix}alice@example.com`);

  assert.equal((await call('GET', '/auth/me')).status, 401);
});

test('profile: rejects invalid data and hides email on public view', async () => {
  assert.equal((await call('GET', '/profile/me')).status, 401);

  const invalid = await call('PUT', '/profile/me', {
    headline: 'x'.repeat(120),
    availability: 'Whenever',
  }, alice.token);
  assert.equal(invalid.status, 400);
  assert.ok(invalid.data.errors.length >= 2);

  const own = await call('GET', '/profile/me', null, alice.token);
  assert.equal(own.status, 200);
  assert.equal(own.data.data.user.skillsOffered[0].name, 'Python');

  const nullUpdateResponse = await fetch(`${base}/profile/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${alice.token}`,
    },
    body: 'null',
  });
  const nullUpdate = { status: nullUpdateResponse.status, data: await nullUpdateResponse.json() };
  assert.equal(nullUpdate.status, 400);
  assert.equal(nullUpdate.data.success, false);

  const afterNullUpdate = await call('GET', '/profile/me', null, alice.token);
  assert.equal(afterNullUpdate.status, 200);
  assert.equal(afterNullUpdate.data.data.user.headline, own.data.data.user.headline);
  assert.equal(afterNullUpdate.data.data.user.location, own.data.data.user.location);
  assert.deepEqual(afterNullUpdate.data.data.user.skillsOffered, own.data.data.user.skillsOffered);
  assert.deepEqual(afterNullUpdate.data.data.user.skillsWanted, own.data.data.user.skillsWanted);

  const pub = await call('GET', `/profile/${alice.id}`, null, bob.token);
  assert.equal(pub.status, 200);
  assert.equal('email' in pub.data.data.user, false);
  assert.equal('password' in pub.data.data.user, false);
  assert.equal((await call('GET', '/profile/bad-id', null, bob.token)).status, 400);
  assert.equal((await call('GET', '/profile/000000000000000000000000', null, bob.token)).status, 404);
});

test('discovery: complementary matches, filters and regex-safe search', async () => {
  const matches = await call('GET', '/discovery?complementary=true', null, alice.token);
  assert.equal(matches.status, 200);
  const foundBob = matches.data.data.results.find((u) => u.id === bob.id);
  assert.ok(foundBob);
  assert.equal(foundBob.match.isComplementary, true);

  const filtered = await call('GET', '/discovery?skill=UI%2FUX%20Design&level=Expert&availability=Weekends', null, alice.token);
  assert.ok(filtered.data.data.results.some((u) => u.id === bob.id));
  assert.equal((await call('GET', '/discovery?skill=C%2B%2B', null, alice.token)).status, 200);
  assert.equal((await call('GET', '/discovery')).status, 401);
});

test('exchanges: validation, authorization, accept and reject', async () => {
  const payload = { receiver: bob.id, skillOffered: 'Python', skillWanted: 'UI/UX Design', message: 'Swap?' };
  assert.equal((await call('POST', '/exchanges', { ...payload, receiver: alice.id }, alice.token)).status, 400);
  assert.equal((await call('POST', '/exchanges', { ...payload, skillOffered: 'Rust' }, alice.token)).status, 400);

  const created = await call('POST', '/exchanges', payload, alice.token);
  assert.equal(created.status, 201);
  const id = created.data.data.exchange.id;
  assert.equal(created.data.data.exchange.status, 'pending');

  assert.equal((await call('POST', '/exchanges', payload, alice.token)).status, 409);
  assert.equal((await call('PATCH', `/exchanges/${id}/respond`, { action: 'accept' }, alice.token)).status, 403);
  assert.equal((await call('PATCH', `/exchanges/${id}/respond`, { action: 'nope' }, bob.token)).status, 400);

  const accepted = await call('PATCH', `/exchanges/${id}/respond`, { action: 'accept' }, bob.token);
  assert.equal(accepted.status, 200);
  assert.equal(accepted.data.data.exchange.status, 'accepted');
  assert.equal((await call('PATCH', `/exchanges/${id}/respond`, { action: 'reject' }, bob.token)).status, 400);

  const second = await call('POST', '/exchanges', payload, alice.token);
  assert.equal(second.status, 201);
  const rejected = await call('PATCH', `/exchanges/${second.data.data.exchange.id}/respond`, { action: 'reject' }, bob.token);
  assert.equal(rejected.data.data.exchange.status, 'rejected');

  assert.equal((await call('GET', '/exchanges/sent', null, alice.token)).data.data.exchanges.length, 2);
  assert.equal((await call('GET', '/exchanges/received', null, bob.token)).data.data.exchanges.length, 2);
});

test('dashboard: stats, activity and populated user id shape', async () => {
  assert.equal((await call('GET', '/dashboard')).status, 401);
  const res = await call('GET', '/dashboard', null, alice.token);
  assert.equal(res.status, 200);
  const { stats, recentActivities, acceptedExchanges } = res.data.data;
  assert.equal(stats.skillsOffered, 1);
  assert.equal(stats.skillsWanted, 1);
  assert.equal(stats.acceptedExchanges, 1);
  assert.ok(recentActivities.some((a) => a.type === 'request_accepted'));
  assert.equal(acceptedExchanges[0].sender.id, alice.id);
  assert.equal('_id' in acceptedExchanges[0].sender, false);
});

test('messages: send, unread counts, chronological thread and read receipts', async () => {
  assert.equal((await call('POST', '/messages', { receiver: alice.id, body: 'Hi' }, alice.token)).status, 400);
  assert.equal((await call('POST', '/messages', { receiver: bob.id, body: '   ' }, alice.token)).status, 400);

  assert.equal((await call('POST', '/messages', { receiver: bob.id, body: 'Hello Bob!' }, alice.token)).status, 201);
  assert.equal((await call('POST', '/messages', { receiver: bob.id, body: 'Ready to swap?' }, alice.token)).status, 201);
  assert.equal((await call('POST', '/messages', { receiver: alice.id, body: 'Yes!' }, bob.token)).status, 201);

  const list = await call('GET', '/messages/conversations', null, bob.token);
  assert.equal(list.status, 200);
  assert.equal(list.data.data.conversations[0].unreadCount, 2);

  const thread = await call('GET', `/messages/${alice.id}`, null, bob.token);
  assert.equal(thread.status, 200);
  assert.equal(thread.data.data.messages.length, 3);
  assert.equal(thread.data.data.messages[0].body, 'Hello Bob!');
  assert.equal('email' in thread.data.data.partner, false);

  const afterRead = await call('GET', '/messages/conversations', null, bob.token);
  assert.equal(afterRead.data.data.conversations[0].unreadCount, 0);
  assert.equal((await call('GET', '/messages/bad-id', null, bob.token)).status, 400);
});

test('error middleware returns 404 JSON for unknown routes', async () => {
  const res = await call('GET', '/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.data.success, false);
  assert.match(res.data.message, /Route not found/);
});

test('logout returns a consistent success response', async () => {
  const res = await call('POST', '/auth/logout', {}, alice.token);
  assert.equal(res.status, 200);
  assert.equal(res.data.success, true);
});
