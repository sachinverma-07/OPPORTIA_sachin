import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Navbar } from '../../components/ui/Navbar';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured yet. Add VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error: authErr } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (authErr) {
      setError(authErr.message);
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="d-flex flex-column min-vh-100 op-page-bg">
      <Navbar />
      <main className="container-xl flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <div className="op-card p-4 p-sm-5 w-100" style={{ maxWidth: '460px' }}>
          <div className="d-flex align-items-center gap-2 mb-2">
            <i className="bi bi-compass-fill fs-4 op-text-pink" />
            <h1 className="op-heading fs-3 fw-bold mb-0">Welcome back to OPPORTIA</h1>
          </div>
          <p className="small op-text-beige mb-4">
            Log in to access your matches, documents, and 30-day roadmap.
          </p>

          {error && (
            <div className="alert alert-danger py-2 px-3 small" role="alert">
              <i className="bi bi-exclamation-circle me-2" />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="d-flex flex-column gap-3">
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

            <div>
              <label className="form-label small fw-semibold op-text-cream">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-control op-input"
                placeholder="••••••••"
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-op-primary w-100 mt-2">
              {loading ? 'Signing in...' : 'Log In'}
            </button>
          </form>

          <div className="d-flex justify-content-between align-items-center mt-4 small">
            <Link to="/forgot-password" className="text-decoration-none op-text-beige">
              Forgot password?
            </Link>
            <Link to="/signup" className="text-decoration-none fw-semibold op-text-pink">
              Create free account →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
