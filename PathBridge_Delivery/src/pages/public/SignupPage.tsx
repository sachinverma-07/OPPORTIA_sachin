import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Navbar } from '../../components/ui/Navbar';

export function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setError('Please accept the privacy terms to create your student account.');
      return;
    }
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured yet. Add VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: signUpErr } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });

    setLoading(false);
    if (signUpErr) {
      setError(signUpErr.message);
      return;
    }
    if (data.session) {
      navigate('/onboarding');
    } else {
      setEmailSent(true);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100 op-page-bg">
      <Navbar />
      <main className="container-xl flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <div className="op-card p-4 p-sm-5 w-100" style={{ maxWidth: '480px' }}>
          <div className="d-flex align-items-center gap-2 mb-2">
            <i className="bi bi-compass-fill fs-4 op-text-pink" />
            <h1 className="op-heading fs-3 fw-bold mb-0">Create your OPPORTIA account</h1>
          </div>
          <p className="small op-text-beige mb-4">
            Unlock verified scholarships, internships, and fellowships matched to your profile.
          </p>

          {error && (
            <div className="alert alert-danger py-2 px-3 small" role="alert">
              <i className="bi bi-exclamation-circle me-2" />
              {error}
            </div>
          )}

          {emailSent ? (
            <div className="op-surface-2 p-4">
              <i className="bi bi-check-circle-fill fs-4 text-success" />
              <h2 className="op-heading fs-5 fw-bold mt-2">Verify your email</h2>
              <p className="small op-text-beige mb-3">
                We sent a confirmation link to <strong>{email}</strong>. Once confirmed, log in to complete your onboarding.
              </p>
              <Link to="/login" className="btn btn-op-primary btn-sm">
                Go to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold op-text-cream">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="form-control op-input"
                  placeholder="Sachin Verma"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold op-text-cream">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control op-input"
                  placeholder="sachin.verma@college.edu.in"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold op-text-cream">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-control op-input"
                  placeholder="Minimum 6 characters"
                />
              </div>
              <div className="form-check">
                <input
                  id="op-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="form-check-input"
                />
                <label htmlFor="op-consent" className="form-check-label small op-text-beige">
                  I agree to store my profile privately under OPPORTIA’s student-first RLS policies.
                </label>
              </div>
              <button type="submit" disabled={loading} className="btn btn-op-primary w-100 mt-1">
                {loading ? 'Creating account...' : 'Create Free Account'}
              </button>
            </form>
          )}

          <p className="text-center small op-text-beige mt-4 mb-0">
            Already have an account?{' '}
            <Link to="/login" className="text-decoration-none fw-semibold op-text-pink">
              Log in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
