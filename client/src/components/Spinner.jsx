function Spinner({ label }) {
  return (
    <div className="flex items-center justify-center gap-3 text-sm text-ink-500" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      {label && <span>{label}</span>}
    </div>
  );
}

export default Spinner;
