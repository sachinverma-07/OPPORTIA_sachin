import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { DOCUMENT_LABELS } from '../../lib/eligibility';
import type { DocumentType, StudentDocument } from '../../types/database';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export function DocumentCentrePage() {
  const { user, language } = useAuth();
  const [docs, setDocs] = useState<StudentDocument[]>([]);
  const [docType, setDocType] = useState<DocumentType>('resume');
  const [title, setTitle] = useState('Updated Student Resume');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadDocs = async () => {
    if (!user || !isSupabaseConfigured) return;
    const { data } = await supabase
      .from('student_documents')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });
    setDocs((data ?? []) as StudentDocument[]);
  };

  useEffect(() => {
    loadDocs();
  }, [user]);

  const handleMarkReadyWithoutFile = async () => {
    if (!user) return;
    setError(null);
    const { error: insErr } = await supabase.from('student_documents').insert({
      user_id: user.id,
      doc_type: docType,
      title: title || DOCUMENT_LABELS[docType].en,
      status: 'ready',
    });
    if (insErr) {
      setError(insErr.message);
      return;
    }
    setSuccess('Document marked ready in your Document Passport.');
    loadDocs();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setError(null);
    setSuccess(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Invalid file type. Only PDF, JPG, PNG, and WEBP are allowed.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('File exceeds 5 MB limit.');
      return;
    }

    setUploading(true);
    const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const storagePath = `${user.id}/${safeName}`;

    const { error: uploadErr } = await supabase.storage
      .from('student-documents')
      .upload(storagePath, file, { upsert: false });

    if (uploadErr) {
      setUploading(false);
      setError(`Storage upload failed: ${uploadErr.message}`);
      return;
    }

    const { error: dbErr } = await supabase.from('student_documents').insert({
      user_id: user.id,
      doc_type: docType,
      title: title || file.name,
      status: 'ready',
      storage_path: storagePath,
      file_name: file.name,
      file_size: file.size,
      mime_type: file.type,
    });

    setUploading(false);
    if (dbErr) {
      setError(dbErr.message);
      return;
    }
    setSuccess('Document securely uploaded to your private Supabase Storage bucket.');
    loadDocs();
  };

  const handleDelete = async (doc: StudentDocument) => {
    if (doc.storage_path) {
      await supabase.storage.from('student-documents').remove([doc.storage_path]);
    }
    await supabase.from('student_documents').delete().eq('id', doc.id);
    setDocs((prev) => prev.filter((d) => d.id !== doc.id));
  };

  const handleViewSignedUrl = async (storagePath: string) => {
    const { data, error: urlErr } = await supabase.storage
      .from('student-documents')
      .createSignedUrl(storagePath, 60);
    if (urlErr || !data?.signedUrl) {
      setError(urlErr?.message ?? 'Could not generate temporary link');
      return;
    }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <span className="op-badge op-badge-verified mb-2">
          <i className="bi bi-lock-fill op-text-orange" />
          Private Owner-Only Storage (RLS Protected)
        </span>
        <h1 className="op-page-title mb-1">Document Readiness Passport</h1>
        <p className="small op-text-beige mb-0">
          Upload PDF/image documents (max 5 MB) or mark checklist items ready. Do not upload sensitive Aadhaar or bank details unless needed.
        </p>
      </div>

      {error && <div className="alert alert-danger py-2 px-3 small mb-0">{error}</div>}
      {success && <div className="alert alert-success py-2 px-3 small mb-0">{success}</div>}

      <div className="op-card p-4">
        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold op-text-cream">Document Type</label>
            <select
              value={docType}
              onChange={(e) => {
                const next = e.target.value as DocumentType;
                setDocType(next);
                setTitle(DOCUMENT_LABELS[next].en);
              }}
              className="form-select op-input"
            >
              {(Object.keys(DOCUMENT_LABELS) as DocumentType[]).map((key) => (
                <option key={key} value={key}>
                  {DOCUMENT_LABELS[key][language]}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-8">
            <label className="form-label small fw-semibold op-text-cream">Document Label</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-control op-input"
            />
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <label className="btn btn-op-primary btn-sm mb-0" style={{ cursor: 'pointer' }}>
            <i className="bi bi-upload me-1" />
            {uploading ? 'Uploading...' : 'Upload Private File (PDF/Image)'}
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={handleFileUpload}
              disabled={uploading}
              className="d-none"
            />
          </label>
          <button
            type="button"
            onClick={handleMarkReadyWithoutFile}
            className="btn btn-op-secondary btn-sm"
          >
            Mark Ready (Checklist Only)
          </button>
        </div>
      </div>

      <div className="d-flex flex-column gap-2">
        {docs.length === 0 ? (
          <div className="op-card p-5 text-center small op-text-muted">
            No documents added yet. Add your Resume or Class 12 Marksheet above.
          </div>
        ) : (
          docs.map((doc) => (
            <div
              key={doc.id}
              className="op-card p-3 d-flex flex-wrap align-items-center justify-content-between gap-2"
            >
              <div className="d-flex align-items-center gap-3">
                <i className="bi bi-file-earmark-text fs-4 op-text-pink" />
                <div>
                  <div className="fw-bold small op-text-cream">{doc.title}</div>
                  <div className="small op-text-muted">
                    {DOCUMENT_LABELS[doc.doc_type]?.[language] ?? doc.doc_type} ·{' '}
                    {doc.file_name ? doc.file_name : 'Checklist Ready'}
                  </div>
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="op-badge op-badge-eligible text-capitalize">{doc.status}</span>
                {doc.storage_path && (
                  <button
                    type="button"
                    onClick={() => handleViewSignedUrl(doc.storage_path!)}
                    className="btn btn-op-outline btn-sm"
                  >
                    View File
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(doc)}
                  className="btn btn-sm text-danger"
                  aria-label="Delete document"
                >
                  <i className="bi bi-trash" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
