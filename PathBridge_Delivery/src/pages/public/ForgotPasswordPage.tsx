import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Navbar } from '../../components/ui/Navbar';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured yet. Add VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    setLoading(false);
    if (resetErr) {
      setError(resetErr.message);
      return;
    }
    setSent(true);
  };

  return (
    <div className="d-flex flex-column min-vh-100 op-page-bg">
      <Navbar />
      <main className="container-xl flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <div className="op-card p-4 p-sm-5 w-100" style={{ maxWidth: '460px' }}>
          <div className="d-flex align-items-center gap-2 mb-2">
            <i className="bi bi-key-fill fs-4 op-text-orange" />
            <h1 className="op-heading fs-3 fw-bold mb-0">Reset Password</h1>
          </div>
          <p className="small op-text-beige mb-4">
            Enter your registered email address and we will send you a password reset link.
          </p>

          {error && (
            <div className="alert alert-danger py-2 px-3 small" role="alert">
              <i className="bi bi-exclamation-circle me-2" />
              {error}
            </div>
          )}

          {sent ? (
            <div className="op-surface-2 p-4">
              <i className="bi bi-check-circle-fill fs-4 text-success" />
              <p className="small fw-semibold op-text-cream mt-2 mb-2">Reset link sent to {email}</p>
              <Link to="/login" className="text-decoration-none small fw-semibold op-text-pink">
                Return to Login →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold op-text-cream">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control op-input"
                  placeholder="student@college.edu.in"
                />
              </div>
              <button type="submit" disabled={loading} className="btn btn-op-primary w-100">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          )}

          <p className="text-center small op-text-beige mt-4 mb-0">
            Remembered your password?{' '}
            <Link to="/login" className="text-decoration-none fw-semibold op-text-pink">
              Back to Login
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
