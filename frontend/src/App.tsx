import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import MainLayout from '@/components/layout/MainLayout';
import HomePage from '@/pages/HomePage';
import TestsPage from '@/pages/TestsPage';
import TestDetailPage from '@/pages/TestDetailPage';
import ExamRoomPage from '@/pages/ExamRoomPage';
import ExamResultPage from '@/pages/ExamResultPage';
import HistoryPage from '@/pages/HistoryPage';
import VocabularyPage from '@/pages/VocabularyPage';
import FolderDetailPage from '@/pages/FolderDetailPage';
import SRSStudyPage from '@/pages/SRSStudyPage';
import ProfilePage from '@/pages/ProfilePage';
import AdminPage from '@/pages/AdminPage';
import NotFoundPage from '@/pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Exam room uses full-screen distraction-free layout */}
          <Route path="/tests/:testId/exam/:resultId" element={<ExamRoomPage />} />

          {/* Standard layout pages */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/tests" element={<TestsPage />} />
            <Route path="/tests/:testId" element={<TestDetailPage />} />
            <Route path="/tests/:testId/results/:resultId" element={<ExamResultPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/vocabulary" element={<VocabularyPage />} />
            <Route path="/vocabulary/folders/:folderId" element={<FolderDetailPage />} />
            <Route path="/vocabulary/study" element={<SRSStudyPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
