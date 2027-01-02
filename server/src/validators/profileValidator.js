import { EXPERIENCE_LEVELS, AVAILABILITY_OPTIONS } from '../models/userModel.js';

const MAX_SKILLS_PER_LIST = 10;

// Checks one array of { name, level } skills and returns the cleaned version.
const validateSkillList = (list, fieldName, errors) => {
  if (!Array.isArray(list)) {
    errors.push({ field: fieldName, message: `${fieldName} must be an array of skills` });
    return [];
  }

  if (list.length > MAX_SKILLS_PER_LIST) {
    errors.push({
      field: fieldName,
      message: `You can add at most ${MAX_SKILLS_PER_LIST} skills per list`,
    });
  }

  const seenNames = new Set();
  const cleaned = [];

  list.forEach((skill, index) => {
    const name = typeof skill?.name === 'string' ? skill.name.trim() : '';
    const level = skill?.level;

    if (!name) {
      errors.push({ field: fieldName, message: `Skill #${index + 1} needs a name` });
      return;
    }
    if (name.length > 50) {
      errors.push({ field: fieldName, message: `Skill "${name}" is too long (max 50 characters)` });
      return;
    }
    if (!EXPERIENCE_LEVELS.includes(level)) {
      errors.push({
        field: fieldName,
        message: `Skill "${name}" needs a valid experience level`,
      });
      return;
    }

    const key = name.toLowerCase();
    if (seenNames.has(key)) {
      errors.push({ field: fieldName, message: `Duplicate skill "${name}"` });
      return;
    }
    seenNames.add(key);
    cleaned.push({ name, level });
  });

  return cleaned;
};

// PUT /api/profile/me replaces the full profile, so all fields are validated together.
const validateProfileUpdate = (data = {}) => {
  const errors = [];
  
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    errors.push({ field: 'body', message: 'Profile update must be an object' });
    data = {};
  }

  const text = (value) => (typeof value === 'string' ? value.trim() : '');

  const headline = text(data.headline);
  const bio = text(data.bio);
  const location = text(data.location);
  const availability = data.availability || 'Flexible';

  if (headline.length > 100) {
    errors.push({ field: 'headline', message: 'Headline cannot exceed 100 characters' });
  }
  if (bio.length > 500) {
    errors.push({ field: 'bio', message: 'Bio cannot exceed 500 characters' });
  }
  if (location.length > 80) {
    errors.push({ field: 'location', message: 'Location cannot exceed 80 characters' });
  }
  if (!AVAILABILITY_OPTIONS.includes(availability)) {
    errors.push({ field: 'availability', message: 'Please choose a valid availability option' });
  }

  const skillsOffered = validateSkillList(data.skillsOffered ?? [], 'skillsOffered', errors);
  const skillsWanted = validateSkillList(data.skillsWanted ?? [], 'skillsWanted', errors);

  return {
    errors,
    value: { headline, bio, location, availability, skillsOffered, skillsWanted },
  };
};

export { validateProfileUpdate };
