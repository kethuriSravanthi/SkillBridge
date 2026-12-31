// Reusable message box for errors and success notifications.
const styles = {
  error: 'border-rose-200 bg-rose-50 text-rose-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  info: 'border-brand-200 bg-brand-50 text-brand-700',
};

function Alert({ type = 'error', message, errors = [] }) {
  if (!message) return null;

  return (
    <div className={`rounded-xl border p-3.5 text-sm ${styles[type] || styles.info}`} role="alert">
      <p className="font-medium">{message}</p>
      {errors.length > 0 && (
        <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-xs opacity-90">
          {errors.map((item) => (
            <li key={item.field || item.message}>{item.message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Alert;
