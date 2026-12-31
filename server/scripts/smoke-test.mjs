// Repeatable end-to-end smoke test for the full SkillBridge API.
// Run from server/: npm run test:smoke
// Requires the backend and (optionally) the Vite dev proxy to be running.
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: new URL('../../.env', import.meta.url) });

const base = process.env.SMOKE_API_URL || 'http://localhost:5175/api';
const suffix = Date.now();
const emailPrefix = `smoke_${suffix}_`;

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

let passed = 0;
let failed = 0;
const expect = (label, result, status) => {
  const ok = result.status === status;
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${label} -> ${result.status} (expected ${status})`);
  if (!ok) {
    failed += 1;
    console.log('     ', JSON.stringify(result.data));
  } else {
    passed += 1;
  }
};
const expectTrue = (label, condition) => {
  console.log(`${condition ? 'PASS' : 'FAIL'} | ${label}`);
  condition ? (passed += 1) : (failed += 1);
};

const makeUser = async (name, profile) => {
  const reg = await call('POST', '/auth/register', {
    name,
    email: `${emailPrefix}${name.toLowerCase()}@example.com`,
    password: 'secret123',
  });
  expect(`Register ${name}`, reg, 201);
  const { user, token } = reg.data.data;
  const update = await call('PUT', '/profile/me', profile, token);
  expect(`Save ${name} profile`, update, 200);
  return { ...user, token };
};

try {
  expect('Health check', await call('GET', '/health'), 200);

  const alice = await makeUser('Alice', {
    headline: 'Python backend developer',
    bio: 'Teaching code, learning design',
    location: 'Hyderabad',
    availability: 'Weekends',
    skillsOffered: [{ name: 'Python', level: 'Advanced' }],
    skillsWanted: [{ name: 'UI/UX Design', level: 'Intermediate' }],
  });
  const bob = await makeUser('Bob', {
    headline: 'Product designer',
    bio: 'Design systems enthusiast',
    location: 'Pune',
    availability: 'Weekends',
    skillsOffered: [{ name: 'UI/UX Design', level: 'Expert' }],
    skillsWanted: [{ name: 'Python', level: 'Beginner' }],
  });

  expect('Login', await call('POST', '/auth/login', {
    email: `${emailPrefix}bob@example.com`, password: 'secret123',
  }), 200);
  expect('Current user', await call('GET', '/auth/me', null, alice.token), 200);

  const discovery = await call('GET', '/discovery?complementary=true&availability=Weekends', null, alice.token);
  expect('Complementary discovery', discovery, 200);
  expectTrue(
    'Bob is a complementary match',
    discovery.data.data.results.some((u) => u.id === bob.id && u.match.isComplementary)
  );

  const publicProfile = await call('GET', `/profile/${bob.id}`, null, alice.token);
  expect('Public profile', publicProfile, 200);
  expectTrue(
    'Public profile hides email and password',
    !('email' in publicProfile.data.data.user) && !('password' in publicProfile.data.data.user)
  );

  const req = await call('POST', '/exchanges', {
    receiver: bob.id,
    skillOffered: 'Python',
    skillWanted: 'UI/UX Design',
    message: 'Weekend swap?',
  }, alice.token);
  expect('Send exchange request', req, 201);
  const exchangeId = req.data.data.exchange.id;

  expect('List received requests', await call('GET', '/exchanges/received', null, bob.token), 200);
  expect('Sender cannot accept', await call('PATCH', `/exchanges/${exchangeId}/respond`, { action: 'accept' }, alice.token), 403);
  expect('Receiver accepts', await call('PATCH', `/exchanges/${exchangeId}/respond`, { action: 'accept' }, bob.token), 200);

  const dashboard = await call('GET', '/dashboard', null, alice.token);
  expect('Dashboard', dashboard, 200);
  expectTrue(
    'Dashboard reflects accepted exchange and activity',
    dashboard.data.data.stats.acceptedExchanges === 1 &&
      dashboard.data.data.recentActivities.length > 1
  );
  // Guards against the populated-user "_id" vs "id" serialisation bug.
  expectTrue(
    'Populated users in exchanges expose id, not _id',
    dashboard.data.data.acceptedExchanges[0].sender.id === alice.id &&
      !('_id' in dashboard.data.data.acceptedExchanges[0].sender)
  );

  expect('Send message', await call('POST', '/messages', {
    receiver: bob.id, body: 'See you Saturday!',
  }, alice.token), 201);

  const conversations = await call('GET', '/messages/conversations', null, bob.token);
  expect('List conversations', conversations, 200);
  expectTrue('Unread count before reading', conversations.data.data.conversations[0]?.unreadCount === 1);

  expect('Read conversation', await call('GET', `/messages/${alice.id}`, null, bob.token), 200);
  const afterRead = await call('GET', '/messages/conversations', null, bob.token);
  expectTrue('Unread count after reading', afterRead.data.data.conversations[0]?.unreadCount === 0);

  expect('Logout', await call('POST', '/auth/logout', {}, alice.token), 200);
} finally {
  // Remove all test data so repeated runs leave the database clean.
  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI);
    const users = await mongoose.connection.db.collection('users')
      .find({ email: new RegExp(`^${emailPrefix}`) }, { projection: { _id: 1 } }).toArray();
    const ids = users.map((u) => u._id);
    if (ids.length > 0) {
      await mongoose.connection.db.collection('exchanges')
        .deleteMany({ $or: [{ sender: { $in: ids } }, { receiver: { $in: ids } }] });
      await mongoose.connection.db.collection('messages')
        .deleteMany({ $or: [{ sender: { $in: ids } }, { receiver: { $in: ids } }] });
      await mongoose.connection.db.collection('users').deleteMany({ _id: { $in: ids } });
    }
    await mongoose.disconnect();
    console.log(`Cleaned up ${ids.length} smoke-test account(s).`);
  }
}

console.log(`\n${passed} passed, ${failed} failed.`);
if (failed > 0) process.exitCode = 1;
