import { useEffect, useState } from 'react';
import Alert from '../../../components/Alert.jsx';
import FormField from '../../../components/FormField.jsx';
import SelectField from '../../../components/SelectField.jsx';
import TextAreaField from '../../../components/TextAreaField.jsx';
import { AVAILABILITY_OPTIONS, EXPERIENCE_LEVELS, createEmptySkill } from '../constants.js';

const MAX_SKILLS = 10;
const MAX_NAME_LENGTH = 50;

const toFormState = (user) => ({
  headline: user?.headline || '',
  bio: user?.bio || '',
  location: user?.location || '',
  availability: user?.availability || 'Flexible',
  skillsOffered: (user?.skillsOffered || []).map((skill) => ({ ...skill })),
  skillsWanted: (user?.skillsWanted || []).map((skill) => ({ ...skill })),
});

// Reusable row editor for one "skills offered" or "skills wanted" list.
function SkillListEditor({ title, subtitle, name, skills, onChange, onAdd, onRemove, errors, highlighted = false }) {
  return (
    <div
      data-skills-group={name}
      className={`rounded-2xl border bg-white p-6 shadow-sm ${
        highlighted ? 'border-brand-400 ring-2 ring-brand-100' : 'border-slate-200'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink-900">{title}</h2>
          <p className="mt-0.5 text-xs text-ink-500">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          disabled={skills.length >= MAX_SKILLS}
          className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Add skill
        </button>
      </div>

      {errors && <p className="mt-3 text-xs text-rose-600">{errors}</p>}

      {skills.length === 0 ? (
        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-ink-500">
          No skills added yet. Click "+ Add skill" to get started.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {skills.map((skill, index) => (
            <div key={index} className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                value={skill.name}
                onChange={(event) => onChange(index, 'name', event.target.value)}
                placeholder="e.g. Python, UI/UX Design"
                maxLength={MAX_NAME_LENGTH}
                aria-label={`${name} skill ${index + 1} name`}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-ink-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 sm:flex-1"
              />
              <div className="flex items-center gap-2">
                <select
                  value={skill.level}
                  onChange={(event) => onChange(index, 'level', event.target.value)}
                  aria-label={`${name} skill ${index + 1} level`}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 sm:w-40"
                >
                  {EXPERIENCE_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  aria-label={`Remove skill ${index + 1}`}
                  className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:border-rose-300 hover:text-rose-600"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileForm({ initialProfile, onSave, onCancel, focusSkills = '' }) {
  const [form, setForm] = useState(() => toFormState(initialProfile));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // When the user clicks a skill card on the profile view, scroll to that
  // exact list and focus its first input (or its "Add skill" button if empty).
  useEffect(() => {
    if (!focusSkills) return;
    const section = document.querySelector(`[data-skills-group="${focusSkills}"]`);
    if (!section) return;
    section.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const firstInput = section.querySelector('input[type="text"]');
    (firstInput || section.querySelector('button') || section).focus();
  }, [focusSkills]);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const updateSkill = (group, index, field, value) => {
    setForm((previous) => ({
      ...previous,
      [group]: previous[group].map((skill, i) =>
        i === index ? { ...skill, [field]: value } : skill
      ),
    }));
    setFieldErrors((previous) => ({ ...previous, [group]: undefined }));
  };

  const addSkill = (group) => {
    if (form[group].length >= MAX_SKILLS) return;
    setForm((previous) => ({ ...previous, [group]: [...previous[group], createEmptySkill()] }));
  };

  const removeSkill = (group, index) => {
    setForm((previous) => ({
      ...previous,
      [group]: previous[group].filter((_, i) => i !== index),
    }));
  };

  const cleanSkills = (list, group, errors) => {
    // Blank rows are ignored, so users can remove a skill by clearing its name.
    const cleaned = [];
    const seen = new Set();
    list.forEach((skill) => {
      const name = skill.name.trim();
      if (!name) return;
      const key = name.toLowerCase();
      if (seen.has(key)) {
        errors[group] = `Duplicate skill "${name}"`;
        return;
      }
      seen.add(key);
      cleaned.push({ name, level: skill.level });
    });
    return cleaned;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const errors = {};

    if (form.headline.length > 100) errors.headline = 'Headline cannot exceed 100 characters';
    if (form.bio.length > 500) errors.bio = 'Bio cannot exceed 500 characters';
    if (form.location.length > 80) errors.location = 'Location cannot exceed 80 characters';

    const skillsOffered = cleanSkills(form.skillsOffered, 'skillsOffered', errors);
    const skillsWanted = cleanSkills(form.skillsWanted, 'skillsWanted', errors);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        headline: form.headline.trim(),
        bio: form.bio.trim(),
        location: form.location.trim(),
        availability: form.availability,
        skillsOffered,
        skillsWanted,
      });
    } catch (err) {
      const data = err.response?.data;
      setFormError(data?.message || err.message || 'Could not save profile');
      const serverFieldErrors = {};
      if (Array.isArray(data?.errors)) {
        data.errors.forEach(({ field, message }) => {
          if (field) serverFieldErrors[field] = message;
        });
      }
      setFieldErrors(serverFieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">Edit your profile</h1>
        <p className="mt-1 text-sm text-ink-500">
          Help other members understand what you can teach and what you want to learn.
        </p>

        <div className="mt-6 space-y-4">
          <Alert message={formError} />
          <FormField
            label="Headline"
            name="headline"
            value={form.headline}
            onChange={handleFieldChange}
            error={fieldErrors.headline}
            placeholder="e.g. Python developer learning UI/UX design"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Location"
              name="location"
              value={form.location}
              onChange={handleFieldChange}
              error={fieldErrors.location}
              placeholder="e.g. Hyderabad, India"
            />
            <SelectField
              label="Availability"
              name="availability"
              value={form.availability}
              onChange={handleFieldChange}
              options={AVAILABILITY_OPTIONS}
              error={fieldErrors.availability}
            />
          </div>
          <TextAreaField
            label="About you"
            name="bio"
            value={form.bio}
            onChange={handleFieldChange}
            error={fieldErrors.bio}
            placeholder="Share your background, interests, and learning goals..."
          />
        </div>
      </div>

      <SkillListEditor
        title="Skills I offer"
        subtitle="Choose the level you are confident teaching"
        name="offered"
        skills={form.skillsOffered}
        onChange={(index, field, value) => updateSkill('skillsOffered', index, field, value)}
        onAdd={() => addSkill('skillsOffered')}
        onRemove={(index) => removeSkill('skillsOffered', index)}
        errors={fieldErrors.skillsOffered}
        highlighted={focusSkills === 'offered'}
      />

      <SkillListEditor
        title="Skills I want to learn"
        subtitle="Choose the level you would like to reach"
        name="wanted"
        skills={form.skillsWanted}
        onChange={(index, field, value) => updateSkill('skillsWanted', index, field, value)}
        onAdd={() => addSkill('skillsWanted')}
        onRemove={(index) => removeSkill('skillsWanted', index)}
        errors={fieldErrors.skillsWanted}
        highlighted={focusSkills === 'wanted'}
      />

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Saving...' : 'Save profile'}
        </button>
      </div>
    </form>
  );
}

export default ProfileForm;
