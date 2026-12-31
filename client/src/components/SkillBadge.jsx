// Reusable pill for a single { name, level } skill.
// "tone" visually separates skills offered from skills wanted.
const offeredTone = {
  badge: 'border-brand-200 bg-brand-50 text-brand-800',
  level: 'bg-brand-100 text-brand-700',
};
const wantedTone = {
  badge: 'border-teal-200 bg-teal-50 text-teal-800',
  level: 'bg-teal-100 text-teal-700',
};

function SkillBadge({ name, level, tone = 'offered' }) {
  const styles = tone === 'wanted' ? wantedTone : offeredTone;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${styles.badge}`}
    >
      {name}
      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${styles.level}`}>
        {level}
      </span>
    </span>
  );
}

export default SkillBadge;
