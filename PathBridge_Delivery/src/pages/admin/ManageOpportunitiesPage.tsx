import { Link } from 'react-router-dom';
import { useOpportunities } from '../../hooks/useOpportunities';
import { supabase } from '../../lib/supabase';

export function ManageOpportunitiesPage() {
  const { opportunities, loading, refetch } = useOpportunities({ includeAllForAdmin: true });

  const handleDelete = async (id: string) => {
    await supabase.from('opportunities').delete().eq('id', id);
    refetch();
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex justify-content-between align-items-center">
        <div>
          <h1 className="op-page-title mb-1">Manage Opportunities</h1>
          <p className="small op-text-beige mb-0">Edit, publish, or remove opportunity listings.</p>
        </div>
        <Link to="/admin/opportunities/new" className="btn btn-op-primary btn-sm">
          <i className="bi bi-plus-lg me-1" />
          Add Opportunity
        </Link>
      </div>

      {loading ? (
        <div className="small op-text-muted">Loading opportunities...</div>
      ) : (
        <div className="op-card overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Published</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {opportunities.map((opp) => (
                  <tr key={opp.id}>
                    <td>
                      <div className="fw-semibold op-text-cream">{opp.title}</div>
                      <div className="op-text-muted" style={{ fontSize: '12px' }}>{opp.organization}</div>
                    </td>
                    <td className="text-capitalize">{opp.category_slug}</td>
                    <td>
                      <span
                        className={`op-badge ${
                          opp.verification_status === 'verified' ? 'op-badge-eligible' : 'op-badge-potential'
                        }`}
                      >
                        {opp.verification_status}
                      </span>
                    </td>
                    <td>{opp.is_published ? 'Yes' : 'No'}</td>
                    <td className="text-end">
                      <Link
                        to={`/admin/opportunities/${opp.id}/edit`}
                        className="btn btn-sm btn-op-outline me-2"
                        aria-label="Edit"
                      >
                        <i className="bi bi-pencil" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(opp.id)}
                        className="btn btn-sm btn-outline-danger"
                        aria-label="Delete"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
