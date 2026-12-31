// Option lists shown in profile forms. Kept in sync with the backend validator.
export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
export const AVAILABILITY_OPTIONS = ['Weekdays', 'Weekends', 'Evenings', 'Flexible'];

// Returns a fresh skill row for the "Add skill" buttons.
export const createEmptySkill = () => ({ name: '', level: 'Intermediate' });
