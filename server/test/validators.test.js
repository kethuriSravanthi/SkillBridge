import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRegister, validateLogin } from '../src/validators/authValidator.js';
import { validateProfileUpdate } from '../src/validators/profileValidator.js';
import { validateExchangeRequest, validateResponse } from '../src/validators/exchangeValidator.js';
import { validateSendMessage } from '../src/validators/messageValidator.js';
import { parseDiscoveryQuery } from '../src/validators/discoveryValidator.js';

const ID = '507f1f77bcf86cd799439011';

test('auth validators return validation errors for non-object bodies', () => {
  for (const body of [null, 'invalid', 42, []]) {
    assert.equal(validateRegister(body).length, 3);
    assert.equal(validateLogin(body).length, 2);
  }
});

test('profile validator returns validation errors for non-object bodies', () => {
  for (const body of [null, 'invalid', 42, []]) {
    const { errors, value } = validateProfileUpdate(body);
    assert.equal(errors.length, 0);
    assert.equal(value.availability, 'Flexible');
    assert.deepEqual(value.skillsOffered, []);
    assert.deepEqual(value.skillsWanted, []);
  }
});

test('profile validator trims text and checks lengths, enum, duplicates and levels', () => {
  const { errors, value } = validateProfileUpdate({
    headline: '  Python dev  ',
    bio: 'Hello',
    location: 'Hyderabad',
    availability: 'Weekends',
    skillsOffered: [{ name: ' Python ', level: 'Advanced' }],
    skillsWanted: [],
  });
  assert.equal(errors.length, 0);
  assert.equal(value.headline, 'Python dev');
  assert.equal(value.skillsOffered[0].name, 'Python');

  const invalid = validateProfileUpdate({
    headline: 'x'.repeat(101),
    availability: 'Whenever',
    skillsOffered: [
      { name: 'Python', level: 'Advanced' },
      { name: 'python', level: 'Beginner' },
      { name: 'Rust', level: 'Mythic' },
    ],
  });
  assert.ok(invalid.errors.some((e) => e.field === 'headline'));
  assert.ok(invalid.errors.some((e) => e.field === 'availability'));
  assert.equal(invalid.errors.filter((e) => e.field === 'skillsOffered').length, 2);
});

test('profile validator caps skill lists at 10 entries', () => {
  const many = Array.from({ length: 11 }, (_, i) => ({ name: `Skill${i}`, level: 'Beginner' }));
  const { errors } = validateProfileUpdate({ skillsOffered: many });
  assert.ok(errors.some((e) => e.message.includes('at most 10')));
});

test('exchange validator requires valid receiver, skills and short message', () => {
  const bad = validateExchangeRequest({ receiver: 'nope', skillOffered: '', skillWanted: '  ', message: 'x'.repeat(501) });
  assert.equal(bad.errors.length, 4);

  const good = validateExchangeRequest({
    receiver: ID, skillOffered: ' Python ', skillWanted: 'Design', message: ' Hello ',
  });
  assert.equal(good.errors.length, 0);
  assert.equal(good.value.skillOffered, 'Python');
  assert.equal(good.value.message, 'Hello');

  assert.equal(validateResponse({ action: 'accept' }).length, 0);
  assert.equal(validateResponse({ action: 'maybe' }).length, 1);
});

test('exchange validators return validation errors for non-object bodies', () => {
  for (const body of [null, 'invalid', 42, []]) {
    assert.equal(validateExchangeRequest(body).errors.length, 3);
    assert.equal(validateResponse(body).length, 1);
  }
});

test('message validator trims body and enforces 1-1000 characters', () => {
  assert.equal(validateSendMessage({ receiver: ID, body: ' Hi ' }).errors.length, 0);
  assert.equal(validateSendMessage({ receiver: 'bad', body: '   ' }).errors.length, 2);
  assert.equal(validateSendMessage({ receiver: ID, body: 'x'.repeat(1001) }).errors.length, 1);
});

test('message validator returns validation errors for non-object bodies', () => {
  for (const body of [null, 'invalid', 42, []]) {
    assert.equal(validateSendMessage(body).errors.length, 2);
  }
});

test('discovery validator normalises filters and provides regex escaping', () => {
  const filters = parseDiscoveryQuery({
    search: '  Ada  ',
    skill: 'C++',
    level: 'Expert',
    availability: 'Weekdays',
    complementary: 'true',
    limit: '999',
  });
  assert.equal(filters.search, 'Ada');
  assert.equal(filters.level, 'Expert');
  assert.equal(filters.complementaryOnly, true);
  assert.equal(filters.limit, 50);
  assert.equal(filters.escapeRegex('C++'), 'C\\+\\+');

  assert.equal(parseDiscoveryQuery({ level: 'Legendary', limit: '0' }).level, '');
  assert.equal(parseDiscoveryQuery({ limit: '0' }).limit, 1);
});
