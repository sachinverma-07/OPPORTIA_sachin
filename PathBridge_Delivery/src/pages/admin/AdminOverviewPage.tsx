import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useOpportunities } from '../../hooks/useOpportunities';

export function AdminOverviewPage() {
  const { opportunities } = useOpportunities({ includeAllForAdmin: true });
  const [studentCount, setStudentCount] = useState(0);
  const [openReports, setOpenReports] = useState(0);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .then(({ count }) => setStudentCount(count ?? 0));
    supabase
      .from('opportunity_reports')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'open')
      .then(({ count }) => setOpenReports(count ?? 0));
  }, []);

  const verifiedCount = opportunities.filter((o) => o.verification_status === 'verified').length;
  const pendingCount = opportunities.filter((o) => o.verification_status === 'pending_review').length;

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="op-page-title mb-1">Admin Console Overview</h1>
          <p className="small op-text-beige mb-0">
            Verify official opportunities, manage student support, and monitor platform trust.
          </p>
        </div>
        <Link to="/admin/opportunities/new" className="btn btn-op-primary btn-sm">
          <i className="bi bi-plus-lg me-1" />
          Add New Opportunity
        </Link>
      </div>

      <div className="row g-3">
        <div className="col-sm-6 col-lg-3">
          <div className="op-card p-4 h-100">
            <div className="d-flex justify-content-between small op-text-muted">
              <span>Verified Opportunities</span>
              <i className="bi bi-compass op-text-pink" />
            </div>
            <div className="op-heading fw-bold fs-2 op-text-cream mt-2">{verifiedCount}</div>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <Link to="/admin/verify" className="op-card p-4 d-block text-decoration-none h-100" style={{ borderColor: 'rgba(244, 166, 42, 0.4)' }}>
            <div className="d-flex justify-content-between small op-text-orange">
              <span>Pending Verification</span>
              <i className="bi bi-patch-check" />
            </div>
            <div className="op-heading fw-bold fs-2 op-text-cream mt-2">{pendingCount}</div>
            <div className="small fw-semibold op-text-orange mt-1">Review Queue →</div>
          </Link>
        </div>

        <div className="col-sm-6 col-lg-3">
          <div className="op-card p-4 h-100">
            <div className="d-flex justify-content-between small op-text-muted">
              <span>Registered Students</span>
              <i className="bi bi-people op-text-cream" />
            </div>
            <div className="op-heading fw-bold fs-2 op-text-cream mt-2">{studentCount}</div>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <Link to="/admin/reports" className="op-card p-4 d-block text-decoration-none h-100">
            <div className="d-flex justify-content-between small op-text-muted">
              <span>Open Reports</span>
              <i className="bi bi-flag text-danger" />
            </div>
            <div className="op-heading fw-bold fs-2 op-text-cream mt-2">{openReports}</div>
          </Link>
        </div>
      </div>
    </div>
  );
}
