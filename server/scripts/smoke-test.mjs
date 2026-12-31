// Executes every phase (1–8) of the SkillBridge API in one run.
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
const phase = (number, title) => console.log(`\n=== Phase ${number}: ${title} ===`);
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

const register = async (name, email) => {
  const result = await call('POST', '/auth/register', {
    name, email, password: 'secret123',
  });
  expect(`Register ${name}`, result, 201);
  const { user, token } = result.data.data;
  return { ...user, token };
};

const aliceEmail = `${emailPrefix}alice@example.com`;
const bobEmail = `${emailPrefix}bob@example.com`;
const aliceProfile = {
  headline: 'Python backend developer',
  bio: 'Teaching code, learning design',
  location: 'Hyderabad',
  availability: 'Weekends',
  skillsOffered: [{ name: 'Python', level: 'Advanced' }],
  skillsWanted: [{ name: 'UI/UX Design', level: 'Intermediate' }],
};
const bobProfile = {
  headline: 'Product designer',
  bio: 'Design systems enthusiast',
  location: 'Pune',
  availability: 'Weekends',
  skillsOffered: [{ name: 'UI/UX Design', level: 'Expert' }],
  skillsWanted: [{ name: 'Python', level: 'Beginner' }],
};

try {
  // ---------------------------------------------------------------- Phase 1
  phase(1, 'Project Setup & Health Check');
  const health = await call('GET', '/health');
  expect('Health check', health, 200);
  expectTrue('API and MongoDB healthy', health.data.data.status === 'ok' && health.data.data.database === 'connected');

  // ---------------------------------------------------------------- Phase 2
  phase(2, 'Authentication (JWT + bcrypt)');
  const alice = await register('Alice', aliceEmail);
  const bob = await register('Bob', bobEmail);
  expectTrue('No password in register response', !('password' in alice));
  expect('Duplicate email blocked', await call('POST', '/auth/register', {
    name: 'Clone', email: aliceEmail, password: 'secret123',
  }), 409);
  expect('Invalid email rejected', await call('POST', '/auth/register', {
    name: 'Bad', email: 'not-an-email', password: 'secret123',
  }), 400);
  expect('Wrong password rejected', await call('POST', '/auth/login', {
    email: bobEmail, password: 'wrong-pass',
  }), 401);
  expect('Login', await call('POST', '/auth/login', {
    email: bobEmail, password: 'secret123',
  }), 200);
  const me = await call('GET', '/auth/me', null, alice.token);
  expect('Current user', me, 200);
  expectTrue('Current user matches Alice', me.data.data.user.email === aliceEmail);
  expect('Protected route without token', await call('GET', '/auth/me'), 401);

  // ---------------------------------------------------------------- Phase 3
  phase(3, 'User Profiles & Skills');
  expect('Profile without token', await call('GET', '/profile/me'), 401);
  const badProfile = await call('PUT', '/profile/me', {
    headline: 'x'.repeat(120),
    availability: 'Whenever',
    skillsOffered: [
      { name: 'Python', level: 'Advanced' },
      { name: 'python', level: 'Beginner' },
      { name: 'Rust', level: 'Legendary' },
    ],
  }, alice.token);
  expect('Invalid profile rejected', badProfile, 400);
  expectTrue('Field-level errors returned', Array.isArray(badProfile.data.errors) && badProfile.data.errors.length >= 3);
  expect('Save Alice profile', await call('PUT', '/profile/me', aliceProfile, alice.token), 200);
  expect('Save Bob profile', await call('PUT', '/profile/me', bobProfile, bob.token), 200);
  const ownProfile = await call('GET', '/profile/me', null, alice.token);
  expect('Read own profile', ownProfile, 200);
  expectTrue('Profile fields persisted', ownProfile.data.data.user.headline === aliceProfile.headline &&
    ownProfile.data.data.user.skillsOffered.length === 1 && ownProfile.data.data.user.skillsWanted.length === 1);
  const publicProfile = await call('GET', `/profile/${bob.id}`, null, alice.token);
  expect('Public profile', publicProfile, 200);
  expectTrue('Public profile hides email and password',
    !('email' in publicProfile.data.data.user) && !('password' in publicProfile.data.data.user));
  expect('Invalid ObjectId rejected', await call('GET', '/profile/bad-id', null, alice.token), 400);
  expect('Missing ObjectId returns 404', await call('GET', '/profile/000000000000000000000000', null, alice.token), 404);

  // ---------------------------------------------------------------- Phase 4
  phase(4, 'Skill Discovery & Complementary Matching');
  expect('Discovery without token', await call('GET', '/discovery'), 401);
  const allUsers = await call('GET', '/discovery', null, alice.token);
  expect('List members', allUsers, 200);
  expectTrue('Self excluded and no email exposed',
    !allUsers.data.data.results.some((u) => u.id === alice.id || 'email' in u));
  const discovery = await call('GET', '/discovery?complementary=true&availability=Weekends', null, alice.token);
  expect('Complementary discovery', discovery, 200);
  expectTrue('Bob is a complementary match',
    discovery.data.data.results.some((u) => u.id === bob.id && u.match.isComplementary));
  const filtered = await call('GET', '/discovery?skill=UI/UX%20Design&level=Expert', null, alice.token);
  expect('Skill + level filter', filtered, 200);
  // Other accounts (e.g. demo users) may also match, so check our own Bob specifically.
  expectTrue('Filter returns Bob',
    filtered.data.data.results.some((u) => u.id === bob.id));
  const searched = await call('GET', '/discovery?search=designer', null, alice.token);
  expectTrue('Text search matches headline', searched.data.data.results.some((u) => u.id === bob.id));
  expect('Regex-safe search', await call('GET', '/discovery?skill=C%2B%2B', null, alice.token), 200);

  // ---------------------------------------------------------------- Phase 5
  phase(5, 'Skill Exchange Requests');
  expect('Self-request blocked', await call('POST', '/exchanges', {
    receiver: alice.id, skillOffered: 'Python', skillWanted: 'UI/UX Design',
  }, alice.token), 400);
  expect('Unowned skill blocked', await call('POST', '/exchanges', {
    receiver: bob.id, skillOffered: 'Rust', skillWanted: 'UI/UX Design',
  }, alice.token), 400);
  const req = await call('POST', '/exchanges', {
    receiver: bob.id,
    skillOffered: 'Python',
    skillWanted: 'UI/UX Design',
    message: 'Weekend swap?',
  }, alice.token);
  expect('Send exchange request', req, 201);
  const exchangeId = req.data.data.exchange.id;
  expectTrue('Request starts pending with no email exposed',
    req.data.data.exchange.status === 'pending' &&
    !('email' in req.data.data.exchange.sender));
  expect('Duplicate pending blocked', await call('POST', '/exchanges', {
    receiver: bob.id, skillOffered: 'Python', skillWanted: 'UI/UX Design',
  }, alice.token), 409);
  expect('Sender cannot accept', await call('PATCH', `/exchanges/${exchangeId}/respond`, { action: 'accept' }, alice.token), 403);
  expect('Invalid action blocked', await call('PATCH', `/exchanges/${exchangeId}/respond`, { action: 'maybe' }, bob.token), 400);
  expect('Receiver accepts', await call('PATCH', `/exchanges/${exchangeId}/respond`, { action: 'accept' }, bob.token), 200);
  expect('Double response blocked', await call('PATCH', `/exchanges/${exchangeId}/respond`, { action: 'reject' }, bob.token), 400);

  const second = await call('POST', '/exchanges', {
    receiver: bob.id, skillOffered: 'Python', skillWanted: 'UI/UX Design',
  }, alice.token);
  expect('Second request after acceptance', second, 201);
  expect('Receiver rejects', await call('PATCH', `/exchanges/${second.data.data.exchange.id}/respond`, { action: 'reject' }, bob.token), 200);
  expect('List sent requests', await call('GET', '/exchanges/sent', null, alice.token), 200);
  expect('List received requests', await call('GET', '/exchanges/received', null, bob.token), 200);

  // ---------------------------------------------------------------- Phase 6
  phase(6, 'Activity Dashboard');
  expect('Dashboard without token', await call('GET', '/dashboard'), 401);
  const dashboard = await call('GET', '/dashboard', null, alice.token);
  expect('Dashboard', dashboard, 200);
  const stats = dashboard.data.data.stats;
  expectTrue('Stats reflect skills and accepted exchange',
    stats.skillsOffered === 1 && stats.skillsWanted === 1 && stats.acceptedExchanges === 1);
  expectTrue('Activity timeline includes accepted event',
    dashboard.data.data.recentActivities.some((a) => a.type === 'request_accepted'));
  expectTrue('Populated users expose id, not _id',
    dashboard.data.data.acceptedExchanges[0].sender.id === alice.id &&
    !('_id' in dashboard.data.data.acceptedExchanges[0].sender));

  // ---------------------------------------------------------------- Phase 7
  phase(7, 'Messaging');
  expect('Message to self blocked', await call('POST', '/messages', {
    receiver: alice.id, body: 'Hello me',
  }, alice.token), 400);
  expect('Empty message blocked', await call('POST', '/messages', {
    receiver: bob.id, body: '   ',
  }, alice.token), 400);
  expect('Overlong message blocked', await call('POST', '/messages', {
    receiver: bob.id, body: 'x'.repeat(1001),
  }, alice.token), 400);
  expect('Alice -> Bob #1', await call('POST', '/messages', {
    receiver: bob.id, body: 'Hello Bob!',
  }, alice.token), 201);
  expect('Alice -> Bob #2', await call('POST', '/messages', {
    receiver: bob.id, body: 'Ready to swap?',
  }, alice.token), 201);
  expect('Bob -> Alice', await call('POST', '/messages', {
    receiver: alice.id, body: 'Yes, weekend works!',
  }, bob.token), 201);
  const conversations = await call('GET', '/messages/conversations', null, bob.token);
  expect('List conversations', conversations, 200);
  expectTrue('Unread count = 2 before reading', conversations.data.data.conversations[0]?.unreadCount === 2);
  const thread = await call('GET', `/messages/${alice.id}`, null, bob.token);
  expect('Read conversation', thread, 200);
  expectTrue('Messages in chronological order and partner private',
    thread.data.data.messages.length === 3 &&
    thread.data.data.messages[0].body === 'Hello Bob!' &&
    !('email' in thread.data.data.partner));
  const afterRead = await call('GET', '/messages/conversations', null, bob.token);
  expectTrue('Unread count = 0 after reading', afterRead.data.data.conversations[0]?.unreadCount === 0);
  expect('Invalid partner ID blocked', await call('GET', '/messages/bad-id', null, bob.token), 400);

  // ---------------------------------------------------------------- Phase 8
  phase(8, 'Final Integration');
  expect('Logout', await call('POST', '/auth/logout', {}, alice.token), 200);
  expect('Final health check', await call('GET', '/health'), 200);
  console.log('NOTE | Frontend build, responsive nav, and docs are verified by scripts/start-dev.ps1');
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
    console.log(`\nCleaned up ${ids.length} smoke-test account(s).`);
  }
}

console.log(`\n========== ALL PHASES SUMMARY: ${passed} passed, ${failed} failed ==========`);
if (failed > 0) process.exitCode = 1;
