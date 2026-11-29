import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { UserRoleType } from '../../types/database';

export function ProtectedRoute({
  children,
  allowedRoles,
  requireOnboarding = false,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRoleType[];
  requireOnboarding?: boolean;
}) {
  const { user, profile, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="d-flex min-vh-100 align-items-center justify-content-center op-page-bg">
        <div className="text-center">
          <div className="spinner-border" style={{ color: '#EC4899' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 small op-text-beige">Loading your OPPORTIA workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (
    requireOnboarding &&
    profile &&
    !profile.onboarding_completed &&
    location.pathname !== '/onboarding'
  ) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}
