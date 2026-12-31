import User from '../models/userModel.js';
import { parseDiscoveryQuery } from '../validators/discoveryValidator.js';

// Compare skill names case-insensitively.
const skillNames = (list = []) => new Set(list.map((item) => item.name.toLowerCase()));

// Work out how well a candidate matches the current user's exchange goals.
const buildMatchInfo = (currentUser, candidate) => {
  const myWanted = skillNames(currentUser.skillsWanted);
  const myOffered = skillNames(currentUser.skillsOffered);

  // Skills the candidate can teach me
  const canTeachMe = candidate.skillsOffered
    .filter((skill) => myWanted.has(skill.name.toLowerCase()))
    .map((skill) => skill.name);

  // Skills I can teach the candidate
  const wantToLearnFromMe = candidate.skillsWanted
    .filter((skill) => myOffered.has(skill.name.toLowerCase()))
    .map((skill) => skill.name);

  const isComplementary = canTeachMe.length > 0 && wantToLearnFromMe.length > 0;
  const score = canTeachMe.length + wantToLearnFromMe.length + (isComplementary ? 10 : 0);

  return { isComplementary, canTeachMe, wantToLearnFromMe, score };
};

const discoverUsers = async (currentUserId, rawQuery) => {
  const filters = parseDiscoveryQuery(rawQuery);
  const currentUser = await User.findById(currentUserId);

  // Always exclude the logged-in user themselves.
  const mongoFilter = { _id: { $ne: currentUserId } };

  if (filters.search) {
    const pattern = new RegExp(filters.escapeRegex(filters.search), 'i');
    mongoFilter.$or = [
      { name: pattern },
      { headline: pattern },
      { 'skillsOffered.name': pattern },
      { 'skillsWanted.name': pattern },
    ];
  }

  if (filters.skill) {
    const pattern = new RegExp(`^${filters.escapeRegex(filters.skill)}$`, 'i');
    mongoFilter.$and = [
      ...(mongoFilter.$and || []),
      { $or: [{ 'skillsOffered.name': pattern }, { 'skillsWanted.name': pattern }] },
    ];
  }

  if (filters.level) {
    mongoFilter.$and = [
      ...(mongoFilter.$and || []),
      { $or: [{ 'skillsOffered.level': filters.level }, { 'skillsWanted.level': filters.level }] },
    ];
  }

  if (filters.availability) {
    mongoFilter.availability = filters.availability;
  }

  // Fetch candidates (capped at 100), score them in JavaScript, then apply the
  // complementary toggle and pagination. This is simple and fine for assignment scale.
  const candidates = await User.find(mongoFilter)
    .select('name headline bio location availability skillsOffered skillsWanted createdAt')
    .sort({ createdAt: -1 })
    .limit(100);

  const results = candidates
    .map((candidate) => {
      const publicProfile = candidate.toPublicProfile();
      return { ...publicProfile, match: buildMatchInfo(currentUser, publicProfile) };
    })
    .filter((candidate) => !filters.complementaryOnly || candidate.match.isComplementary)
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, filters.limit);

  return { results, total: results.length, appliedFilters: {
    search: filters.search,
    skill: filters.skill,
    level: filters.level,
    availability: filters.availability,
    complementaryOnly: filters.complementaryOnly,
  } };
};

export { discoverUsers };
