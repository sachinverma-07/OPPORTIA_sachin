import { Link } from 'react-router-dom';
import type { Opportunity } from '../../types/database';
import type { EligibilityResult } from '../../lib/eligibility';
import { getDeadlineRisk } from '../../lib/eligibility';
import { EligibilityBadge, VerifiedBadge, DeadlineBadge } from '../ui/Badges';

interface OpportunityCardProps {
  opportunity: Opportunity;
  eligibility?: EligibilityResult;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  lang?: 'en' | 'hi';
  detailBasePath?: string;
}

export function OpportunityCard({
  opportunity,
  eligibility,
  isSaved = false,
  onToggleSave,
  lang = 'en',
  detailBasePath = '/opportunities',
}: OpportunityCardProps) {
  const title = lang === 'hi' && opportunity.title_hi ? opportunity.title_hi : opportunity.title;
  const description =
    lang === 'hi' && opportunity.description_hi ? opportunity.description_hi : opportunity.description;
  const deadlineInfo = getDeadlineRisk(opportunity.deadline, opportunity.is_rolling);

  return (
    <article className="op-card p-4 h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <span className="op-badge op-badge-pink text-uppercase">
            {opportunity.category_slug.replace('-', ' ')}
          </span>
          <div className="d-flex align-items-center gap-2">
            {opportunity.verification_status === 'verified' && (
              <VerifiedBadge lastVerifiedAt={opportunity.last_verified_at} lang={lang} />
            )}
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(opportunity.id)}
                className="btn btn-sm btn-op-outline"
                style={isSaved ? { borderColor: '#EC4899', color: '#EC4899' } : undefined}
                aria-label={isSaved ? 'Remove from saved' : 'Save opportunity'}
              >
                <i className={`bi ${isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'}`} />
              </button>
            )}
          </div>
        </div>

        <h3 className="op-heading fw-bold fs-5 mt-3 mb-1">
          <Link to={`${detailBasePath}/${opportunity.id}`} className="text-decoration-none op-text-cream">
            {title}
          </Link>
        </h3>
        <div className="small op-text-muted mb-3">{opportunity.organization}</div>

        <p className="small op-text-beige mb-3" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {description}
        </p>

        <div className="op-surface-2 p-2 px-3 small mb-3">
          <span className="fw-semibold op-text-cream">Benefits: </span>
          <span className="op-text-beige">{opportunity.benefits}</span>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
          {eligibility && <EligibilityBadge state={eligibility.state} lang={lang} />}
          <DeadlineBadge risk={deadlineInfo.risk} label={deadlineInfo.label} />
          <span className="small op-text-muted d-inline-flex align-items-center gap-1">
            <i className="bi bi-geo-alt" />
            {opportunity.location}
          </span>
        </div>

        {eligibility && (
          <div
            className="d-flex align-items-center justify-content-between pt-2 small"
            style={{ borderTop: '1px solid rgba(213, 196, 174, 0.14)' }}
          >
            <span className="fw-semibold op-text-cream">
              <i className="bi bi-stars me-1 op-text-pink" />
              {eligibility.matchScore}% Match · {eligibility.applyConfidenceScore}% Confidence
            </span>
            {eligibility.missingDocuments.length > 0 && (
              <span className="op-text-orange fw-medium">
                {eligibility.missingDocuments.length} doc(s) missing
              </span>
            )}
          </div>
        )}
      </div>

      <div
        className="d-flex align-items-center justify-content-between gap-2 pt-3 mt-3"
        style={{ borderTop: '1px solid rgba(213, 196, 174, 0.14)' }}
      >
        <Link
          to={`${detailBasePath}/${opportunity.id}`}
          className="text-decoration-none small fw-semibold op-text-pink"
        >
          Check Eligibility & Steps <i className="bi bi-arrow-right ms-1" />
        </Link>
        <a
          href={opportunity.official_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-op-outline btn-sm"
        >
          Official Site <i className="bi bi-box-arrow-up-right ms-1" />
        </a>
      </div>
    </article>
  );
}
