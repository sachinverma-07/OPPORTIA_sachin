import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { DashboardLayout } from './components/ui/DashboardLayout';

// Public pages
import { LandingPage } from './pages/public/LandingPage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { PublicExplorePage } from './pages/public/PublicExplorePage';
import { OpportunityDetailPage } from './pages/public/OpportunityDetailPage';
import { LoginPage } from './pages/public/LoginPage';
import { SignupPage } from './pages/public/SignupPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';
import { ContactPage } from './pages/public/ContactPage';
import { OnboardingPage } from './pages/public/OnboardingPage';

// Student dashboard pages
import { StudentOverviewPage } from './pages/student/StudentOverviewPage';
import { RecommendedOpportunitiesPage } from './pages/student/RecommendedOpportunitiesPage';
import { EligibilityCheckerPage } from './pages/student/EligibilityCheckerPage';
import { SavedOpportunitiesPage } from './pages/student/SavedOpportunitiesPage';
import { ApplicationTrackerPage } from './pages/student/ApplicationTrackerPage';
import { ApplicationAssistantPage } from './pages/student/ApplicationAssistantPage';
import { DeadlineCalendarPage } from './pages/student/DeadlineCalendarPage';
import { DocumentCentrePage } from './pages/student/DocumentCentrePage';
import { GapDetectorPage } from './pages/student/GapDetectorPage';
import { SkillRoadmapPage } from './pages/student/SkillRoadmapPage';
import { MentorConnectPage } from './pages/student/MentorConnectPage';
import { AIAssistantPage } from './pages/student/AIAssistantPage';
import { NotificationsPage } from './pages/student/NotificationsPage';
import { ProfilePage } from './pages/student/ProfilePage';
import { SettingsPage } from './pages/student/SettingsPage';

// Admin dashboard pages
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { VerifyOpportunitiesPage } from './pages/admin/VerifyOpportunitiesPage';
import { ManageOpportunitiesPage } from './pages/admin/ManageOpportunitiesPage';
import { OpportunityFormPage } from './pages/admin/OpportunityFormPage';
import { ManageStudentsPage } from './pages/admin/ManageStudentsPage';
import { MentorManagementPage } from './pages/admin/MentorManagementPage';
import { UserManagementPage } from './pages/admin/UserManagementPage';
import { ManageReportsPage } from './pages/admin/ManageReportsPage';
import { PlatformAnalyticsPage } from './pages/admin/PlatformAnalyticsPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/explore" element={<PublicExplorePage />} />
            <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/contact" element={<ContactPage />} />

          {/* Onboarding */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />

          {/* Student Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <StudentOverviewPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/explore"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <PublicExplorePage embedded />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/opportunities/:id"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <OpportunityDetailPage embedded />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/recommended"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <RecommendedOpportunitiesPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/eligibility"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <EligibilityCheckerPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/saved"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <SavedOpportunitiesPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/tracker"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <ApplicationTrackerPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/assistant-guide"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <ApplicationAssistantPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/deadlines"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <DeadlineCalendarPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/documents"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <DocumentCentrePage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/gaps"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <GapDetectorPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/roadmap"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <SkillRoadmapPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/mentors"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <MentorConnectPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/ai"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <AIAssistantPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/notifications"
            element={
              <ProtectedRoute requireOnboarding>
                <DashboardLayout mode="student">
                  <NotificationsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/profile"
            element={
              <ProtectedRoute>
                <DashboardLayout mode="student">
                  <ProfilePage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/settings"
            element={
              <ProtectedRoute>
                <DashboardLayout mode="student">
                  <SettingsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout mode="admin">
                  <AdminOverviewPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/verify"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout mode="admin">
                  <VerifyOpportunitiesPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout mode="admin">
                  <ManageOpportunitiesPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/new"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout mode="admin">
                  <OpportunityFormPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities/:id/edit"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout mode="admin">
                  <OpportunityFormPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout mode="admin">
                  <ManageStudentsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/mentors"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout mode="admin">
                  <MentorManagementPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout mode="admin">
                  <UserManagementPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout mode="admin">
                  <ManageReportsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout mode="admin">
                  <PlatformAnalyticsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
