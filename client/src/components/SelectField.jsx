function SelectField({ label, name, value, onChange, options, error, emptyLabel }) {
  return (
    <div>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-ink-700">
          {label}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        aria-label={label || name}
        aria-invalid={Boolean(error)}
        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option === '' ? emptyLabel || 'Any' : option}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export default SelectField;
