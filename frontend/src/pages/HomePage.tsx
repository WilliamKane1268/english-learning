import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { testApi } from '@/api/testApi';
import { testResultApi } from '@/api/testResultApi';
import { vocabularyApi } from '@/api/vocabularyApi';
import type { TestSummaryResponse } from '@/types/test';
import type { TestResultResponse } from '@/types/testResult';
import type { FolderResponse, VocabularyStatisticsResponse } from '@/types/vocabulary';
import {
  Sparkles,
  Trophy,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  TrendingUp,
  BrainCircuit,
  FolderOpen,
  ArrowUpRight,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Badge from '@/components/common/Badge';

export default function HomePage() {
  const { account, accountId } = useAuth();
  const navigate = useNavigate();

  const [recentTests, setRecentTests] = useState<TestSummaryResponse[]>([]);
  const [historyResults, setHistoryResults] = useState<TestResultResponse[]>([]);
  const [folders, setFolders] = useState<FolderResponse[]>([]);
  const [vocabStats, setVocabStats] = useState<VocabularyStatisticsResponse | null>(null);
  const [dueCount, setDueCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadDashboardData() {
      if (!accountId) return;
      try {
        setLoading(true);
        // Load tests, my results, folders, vocabulary stats in parallel
        const [testsRes, historyRes, foldersRes, statsRes, dueRes] = await Promise.allSettled([
          testApi.getAllTests(0, 4),
          testResultApi.getMyTestResults(accountId, 0, 5),
          vocabularyApi.getFolders(accountId),
          vocabularyApi.getStatistics(accountId),
          vocabularyApi.getDueCount(accountId),
        ]);

        if (isMounted) {
          if (testsRes.status === 'fulfilled') setRecentTests(testsRes.value.content || []);
          if (historyRes.status === 'fulfilled') setHistoryResults(historyRes.value.content || []);
          if (foldersRes.status === 'fulfilled') setFolders(foldersRes.value || []);
          if (statsRes.status === 'fulfilled') setVocabStats(statsRes.value || null);
          if (dueRes.status === 'fulfilled') setDueCount(dueRes.value?.dueCount || 0);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadDashboardData();
    return () => {
      isMounted = false;
    };
  }, [accountId]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-500">Đang tổng hợp thông tin học tập của bạn...</p>
      </div>
    );
  }

  // Calculate stats from test history
  const totalCompletedTests = historyResults.length;
  const avgScore = totalCompletedTests > 0
    ? (historyResults.reduce((acc, cur) => acc + (cur.score || 0), 0) / totalCompletedTests).toFixed(1)
    : '0';
  const totalCorrect = historyResults.reduce((acc, cur) => acc + (cur.correctAnswers || 0), 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-800 p-8 sm:p-10 text-white shadow-xl shadow-indigo-950/10">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-indigo-200 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Lộ trình học tập cá nhân hóa
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            Xin chào, {account?.name || 'Học viên'}! 👋
          </h1>
          <p className="mt-2 text-indigo-100 text-sm sm:text-base leading-relaxed">
            Hôm nay bạn có <span className="font-bold text-amber-300">{dueCount} thẻ từ vựng</span> đến hạn ôn tập và nhiều đề thi mới để nâng cao kỹ năng. Hãy cùng bứt phá nào!
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/vocabulary/study"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-900 font-bold text-sm shadow-md hover:bg-indigo-50 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <BrainCircuit className="w-4 h-4 text-indigo-600" />
              Ôn từ vựng SRS ({dueCount})
            </Link>
            <Link
              to="/tests"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-700/80 hover:bg-indigo-700 text-white font-bold text-sm border border-indigo-500/50 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Làm bài kiểm tra
            </Link>
          </div>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-13 h-13 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Điểm trung bình</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{avgScore} <span className="text-xs text-slate-400 font-normal">/ 100</span></p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-13 h-13 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Số câu đúng</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{totalCorrect} <span className="text-xs text-slate-400 font-normal">câu</span></p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-13 h-13 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            <BrainCircuit className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Từ vựng đã lưu</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{vocabStats?.totalFlashCards || 0} <span className="text-xs text-slate-400 font-normal">từ</span></p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-13 h-13 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Bài thi đã làm</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{totalCompletedTests} <span className="text-xs text-slate-400 font-normal">lượt</span></p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Suggested Tests & Vocabulary folders */}
        <div className="lg:col-span-2 space-y-8">
          {/* Recommended Tests */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Bài kiểm tra đề xuất</h2>
                <p className="text-xs text-slate-500 mt-0.5">Rèn luyện các kỹ năng tiếng Anh theo chuẩn khung tham chiếu</p>
              </div>
              <Link to="/tests" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentTests.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                Chưa có bài kiểm tra nào trong hệ thống.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recentTests.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => navigate(`/tests/${t.id}`)}
                    className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-indigo-50/30 hover:border-indigo-100 transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700">
                          {t.skillType}
                        </span>
                        <span className="text-xs text-slate-400">{t.durationMinutes} phút</span>
                      </div>
                      <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                        {t.title}
                      </h3>
                      <div className="mt-2 flex items-center gap-2">
                        <Badge variant="outline">{t.testLevel}</Badge>
                        {t.accessLevel === 'VIP' && (
                          <Badge variant="warning">VIP</Badge>
                        )}
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
                      <span>Bắt đầu ngay</span>
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Vocabulary Folders */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Folder từ vựng đang học</h2>
                <p className="text-xs text-slate-500 mt-0.5">Kho từ vựng cá nhân áp dụng thuật toán ghi nhớ Spaced Repetition</p>
              </div>
              <Link to="/vocabulary" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                Quản lý Folder <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {folders.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                Bạn chưa tạo folder từ vựng nào. Hãy vào mục Từ vựng để tạo mới ngay!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {folders.slice(0, 4).map((f) => (
                  <div
                    key={f.id}
                    onClick={() => navigate(`/vocabulary/folders/${f.id}`)}
                    className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-100/70 transition-all cursor-pointer flex items-center gap-4"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <FolderOpen className="w-6 h-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-slate-900 truncate">{f.folderName}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{f.totalFlashCards} thẻ từ vựng</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Recent Attempt History */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900">Lịch sử gần đây</h2>
              <Link to="/history" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
                Tất cả
              </Link>
            </div>

            {historyResults.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                Chưa có kết quả làm bài nào. Hãy thử làm một bài kiểm tra đầu tiên nhé!
              </div>
            ) : (
              <div className="space-y-4">
                {historyResults.map((h) => (
                  <div
                    key={h.resultId}
                    onClick={() => navigate(`/tests/${h.testId}/results/${h.resultId}`)}
                    className="p-4 rounded-2xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/60 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-slate-800 text-sm line-clamp-1">{h.title}</h4>
                      <span className="text-sm font-black text-indigo-600 shrink-0">
                        {h.score !== null ? `${h.score} đ` : 'Đang làm'}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                      <span>Đúng: {h.correctAnswers}/{h.totalQuestions}</span>
                      <span className={`font-semibold ${h.status === 'COMPLETED' ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {h.status === 'COMPLETED' ? 'Hoàn thành' : h.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
