import FormField from '../../../components/FormField.jsx';
import SelectField from '../../../components/SelectField.jsx';
import { AVAILABILITY_OPTIONS, EXPERIENCE_LEVELS } from '../../profile/constants.js';

function DiscoveryFilters({ filters, onChange, onReset }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-ink-900">Find your next exchange partner</h2>
        <button
          type="button"
          onClick={onReset}
          className="text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          Reset filters
        </button>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <FormField
          label="Search name or skill"
          name="search"
          value={filters.search}
          onChange={(event) => onChange({ search: event.target.value })}
          placeholder="e.g. Python, Ada"
        />
        <FormField
          label="Skill"
          name="skill"
          value={filters.skill}
          onChange={(event) => onChange({ skill: event.target.value })}
          placeholder="Exact skill name"
        />
        <SelectField
          label="Experience level"
          name="level"
          value={filters.level}
          onChange={(event) => onChange({ level: event.target.value })}
          options={['', ...EXPERIENCE_LEVELS]}
          emptyLabel="Any level"
        />
        <SelectField
          label="Availability"
          name="availability"
          value={filters.availability}
          onChange={(event) => onChange({ availability: event.target.value })}
          options={['', ...AVAILABILITY_OPTIONS]}
          emptyLabel="Any availability"
        />
      </div>

      <label className="mt-4 inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink-700">
        <input
          type="checkbox"
          checked={filters.complementaryOnly}
          onChange={(event) => onChange({ complementaryOnly: event.target.checked })}
          className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
        Show only complementary matches (they teach what I want, and want what I teach)
      </label>
    </div>
  );
}

export default DiscoveryFilters;
