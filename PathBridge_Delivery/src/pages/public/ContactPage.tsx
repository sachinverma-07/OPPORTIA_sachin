import React, { useState } from 'react';
import { Navbar } from '../../components/ui/Navbar';
import { Footer } from '../../components/ui/Footer';

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="d-flex flex-column min-vh-100 op-page-bg">
      <Navbar />
      <main className="container-xl py-5 flex-grow-1">
        <div className="row g-5">
          <div className="col-lg-5">
            <h1 className="op-page-title mb-3">Contact OPPORTIA</h1>
            <p className="op-text-beige mb-4">
              Have a verified scholarship, internship, or college partnership to submit? Or need help with your student account? Reach out to our team.
            </p>
            <div className="d-flex flex-column gap-3 small op-text-cream">
              <div>
                <i className="bi bi-envelope-fill me-2 op-text-pink" />
                support@opportia.edu.in
              </div>
              <div>
                <i className="bi bi-building me-2 op-text-orange" />
                PS 06 — Opportunity Access Initiative, India
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="op-card p-4 p-sm-5">
              {submitted ? (
                <div className="text-center py-4">
                  <i className="bi bi-check-circle-fill fs-1 text-success" />
                  <h2 className="op-heading fs-4 fw-bold mt-3">Message Received</h2>
                  <p className="small op-text-beige">
                    Thank you, {name}. We will review your inquiry and reply to {email}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="btn btn-op-outline btn-sm mt-2"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold op-text-cream">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="form-control op-input"
                      placeholder="Aarav Kumar"
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold op-text-cream">Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-control op-input"
                      placeholder="aarav@college.edu.in"
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold op-text-cream">Message</label>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="form-control op-input"
                      placeholder="Tell us how we can help..."
                    />
                  </div>
                  <button type="submit" className="btn btn-op-primary">
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
