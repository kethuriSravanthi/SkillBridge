import { EXPERIENCE_LEVELS, AVAILABILITY_OPTIONS } from '../models/userModel.js';

// Escape regex special characters so user input like "C++" is treated as literal text.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Turns raw URL query strings into safe, normalised filter values.
const parseDiscoveryQuery = (query = {}) => {
  const stringValue = (value, maxLength) =>
    typeof value === 'string' ? value.trim().slice(0, maxLength) : '';

  const search = stringValue(query.search, 60);
  const skill = stringValue(query.skill, 50);
  const level = EXPERIENCE_LEVELS.includes(query.level) ? query.level : '';
  const availability = AVAILABILITY_OPTIONS.includes(query.availability)
    ? query.availability
    : '';
  const complementaryOnly = query.complementary === 'true';

  const requestedLimit = Number(query.limit);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(Math.trunc(requestedLimit), 1), 50)
    : 24;

  return { search, skill, level, availability, complementaryOnly, limit, escapeRegex };
};

export { parseDiscoveryQuery };
