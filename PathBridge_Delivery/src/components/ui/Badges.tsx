import type { EligibilityState, DeadlineRisk } from '../../lib/eligibility';

export function EligibilityBadge({
  state,
  lang = 'en',
}: {
  state: EligibilityState;
  lang?: 'en' | 'hi';
}) {
  if (state === 'eligible') {
    return (
      <span className="op-badge op-badge-eligible">
        <i className="bi bi-check-circle-fill" />
        {lang === 'hi' ? 'पात्र (Eligible)' : 'Eligible'}
      </span>
    );
  }
  if (state === 'potentially_eligible') {
    return (
      <span className="op-badge op-badge-potential">
        <i className="bi bi-exclamation-triangle-fill" />
        {lang === 'hi' ? 'संभावित पात्र' : 'Potentially Eligible'}
      </span>
    );
  }
  return (
    <span className="op-badge op-badge-not-eligible">
      <i className="bi bi-x-circle-fill" />
      {lang === 'hi' ? 'पात्र नहीं' : 'Not Eligible'}
    </span>
  );
}

export function VerifiedBadge({
  lastVerifiedAt,
  lang = 'en',
}: {
  lastVerifiedAt?: string;
  lang?: 'en' | 'hi';
}) {
  const formattedDate = lastVerifiedAt
    ? new Date(lastVerifiedAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;
  return (
    <span
      className="op-badge op-badge-verified"
      title={formattedDate ? `Verified on ${formattedDate}` : 'Official Source Verified'}
    >
      <i className="bi bi-patch-check-fill op-text-orange" />
      {lang === 'hi' ? 'सत्यापित' : 'Verified'}
      {formattedDate ? ` · ${formattedDate}` : ''}
    </span>
  );
}

export function DeadlineBadge({ risk, label }: { risk: DeadlineRisk; label: string }) {
  const cls =
    risk === 'urgent' || risk === 'overdue'
      ? 'op-badge-not-eligible'
      : risk === 'approaching'
        ? 'op-badge-potential'
        : risk === 'submitted' || risk === 'safe'
          ? 'op-badge-eligible'
          : 'op-badge-verified';

  return (
    <span className={`op-badge ${cls}`}>
      <i className="bi bi-clock" />
      {label}
    </span>
  );
}
