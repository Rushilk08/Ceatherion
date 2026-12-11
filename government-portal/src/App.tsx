import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PortalProvider } from './context/PortalContext';
import { LanguageProvider } from './context/LanguageContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { PortalLayout } from './components/layout/PortalLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ComplaintsPage } from './pages/ComplaintsPage';
import { ComplaintDetailPage } from './pages/ComplaintDetailPage';
import { ResolutionEvidencePage } from './pages/ResolutionEvidencePage';
import { OverdueComplaintsPage } from './pages/OverdueComplaintsPage';
import { RecurringIssuesPage } from './pages/RecurringIssuesPage';
import { RecurringIssueDetailPage } from './pages/RecurringIssueDetailPage';
import { ReportsPage } from './pages/ReportsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';

export const AppRoutes: React.FC = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />

    <Route
      path="/dashboard"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <DashboardPage />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/complaints"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <ComplaintsPage />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/assigned-complaints"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <ComplaintsPage assignedOnly />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/complaints/:id"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <ComplaintDetailPage />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/resolution-evidence"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <ResolutionEvidencePage />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/overdue-complaints"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <OverdueComplaintsPage />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/recurring-issues"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <RecurringIssuesPage />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/recurring-issues/:civicIssueId"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <RecurringIssueDetailPage />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/reports"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <ReportsPage />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/notifications"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <NotificationsPage />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/settings"
      element={
        <ProtectedRoute>
          <PortalLayout>
            <SettingsPage />
          </PortalLayout>
        </ProtectedRoute>
      }
    />
    <Route path="/profile" element={<Navigate to="/settings?tab=profile" replace />} />
    <Route path="/analytics" element={<Navigate to="/settings?tab=analytics" replace />} />

    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

export function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <PortalProvider>
            <AppRoutes />
          </PortalProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
