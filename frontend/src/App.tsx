import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import ProtectedRoute from '@/routes/ProtectedRoute';

// Layouts
import MainLayout from '@/components/layout/MainLayout';
import AdminLayout from '@/components/layout/AdminLayout';

// Public & Auth Pages
import LoginPage from '@/pages/LoginPage';
import OAuth2CallbackPage from '@/pages/OAuth2CallbackPage';
import NotFoundPage from '@/pages/NotFoundPage';

// User & Public Pages
import HomePage from '@/pages/HomePage';
import DashboardPage from '@/pages/DashboardPage';
import TestsPage from '@/pages/TestsPage';
import TestDetailPage from '@/pages/TestDetailPage';
import TestAttemptPage from '@/pages/TestAttemptPage';
import TestResultPage from '@/pages/TestResultPage';
import HistoryPage from '@/pages/HistoryPage';
import VocabularyPage from '@/pages/VocabularyPage';
import FolderDetailPage from '@/pages/FolderDetailPage';
import SRSStudyPage from '@/pages/SRSStudyPage';
import ProfilePage from '@/pages/ProfilePage';
import AiGeneratorPage from '@/pages/AiGeneratorPage';

// Admin Pages
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminAccountsPage from '@/pages/admin/AdminAccountsPage';
import AdminTestsPage from '@/pages/admin/AdminTestsPage';
import AdminCreateTestPage from '@/pages/admin/AdminCreateTestPage';
import AdminTestContentsPage from '@/pages/admin/AdminTestContentsPage';
import AdminQuestionsPage from '@/pages/admin/AdminQuestionsPage';
import AdminQuestionOptionsPage from '@/pages/admin/AdminQuestionOptionsPage';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/oauth2/callback" element={<OAuth2CallbackPage />} />

            {/* Exam room uses distraction-free layout (protected) */}
            <Route
              path="/tests/:testId/exam/:resultId"
              element={
                <ProtectedRoute>
                  <TestAttemptPage />
                </ProtectedRoute>
              }
            />

            {/* Main Layout containing Public & Protected Routes */}
            <Route element={<MainLayout />}>
              {/* Public Accessible Pages */}
              <Route path="/" element={<HomePage />} />
              <Route path="/tests" element={<TestsPage />} />
              <Route path="/tests/:testId" element={<TestDetailPage />} />

              {/* User Protected Routes */}
              <Route
                path="/ai-generator"
                element={
                  <ProtectedRoute>
                    <AiGeneratorPage />
                  </ProtectedRoute>
                }
              />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tests/:testId/results/:resultId"
              element={
                <ProtectedRoute>
                  <TestResultPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <HistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vocabulary"
              element={
                <ProtectedRoute>
                  <VocabularyPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vocabulary/folders/:folderId"
              element={
                <ProtectedRoute>
                  <FolderDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vocabulary/study"
              element={
                <ProtectedRoute>
                  <SRSStudyPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Admin Portal with AdminLayout (Role ADMIN protected) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="accounts" element={<AdminAccountsPage />} />
            <Route path="tests" element={<AdminTestsPage />} />
            <Route path="tests/create" element={<AdminCreateTestPage />} />
            <Route path="test-contents" element={<AdminTestContentsPage />} />
            <Route path="questions" element={<AdminQuestionsPage />} />
            <Route path="options" element={<AdminQuestionOptionsPage />} />
          </Route>

          {/* 404 Route */}
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
