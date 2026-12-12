import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { testApi } from '@/api/testApi';
import { testResultApi } from '@/api/testResultApi';
import { vocabularyApi } from '@/api/vocabularyApi';
import type { TestSummaryResponse } from '@/types/test';
import type { TestResultResponse } from '@/types/testResult';
import type { FolderResponse } from '@/types/vocabulary';
import {
  Sparkles,
  Trophy,
  CheckCircle2,
  ArrowRight,
  BrainCircuit,
  FolderOpen,
  Clock,
  Award,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Badge from '@/components/common/Badge';

export default function DashboardPage() {
  const { account, accountId } = useAuth();

  const [recentTests, setRecentTests] = useState<TestSummaryResponse[]>([]);
  const [historyResults, setHistoryResults] = useState<TestResultResponse[]>([]);
  const [folders, setFolders] = useState<FolderResponse[]>([]);
  const [dueCount, setDueCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadDashboardData() {
      if (!accountId) return;
      try {
        setLoading(true);
        const [testsRes, historyRes, foldersRes, , dueRes] = await Promise.allSettled([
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
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-500">Đang đồng bộ tiến độ học tập của bạn...</p>
      </div>
    );
  }

  const completedTests = historyResults.filter((r) => r.status === 'COMPLETED');
  const avgScore =
    completedTests.length > 0
      ? (
          completedTests.reduce((acc, curr) => acc + (curr.score || 0), 0) / completedTests.length
        ).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/30 text-indigo-200 text-xs font-bold border border-indigo-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Trung tâm Tiến độ Học tập cá nhân</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Chào mừng trở lại, {account?.name || 'Học viên'}!
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200 font-normal">
            Gói dịch vụ: <span className="font-bold text-amber-300">{account?.subscriptionPlan || 'FREE'}</span> • Email: {account?.email}
          </p>
        </div>
      </div>

      {/* KPI Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Số bài đã thi</p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{completedTests.length}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Điểm trung bình</p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{avgScore}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Thư mục Từ vựng</p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{folders.length}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <FolderOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Từ cần ôn hôm nay</p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{dueCount}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <BrainCircuit className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main 2-column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Recent Activity & Test History */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600" />
              <span>Lịch sử làm bài gần đây</span>
            </h2>
            <Link to="/history" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
              Xem toàn bộ
            </Link>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            {historyResults.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                Bạn chưa thực hiện bài kiểm tra nào. Hãy chọn một bài thi để bắt đầu!
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {historyResults.map((item) => (
                  <div key={item.resultId} className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm truncate max-w-md">{item.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Ngày làm: {new Date(item.startedAt).toLocaleDateString('vi-VN')}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-sm font-black text-slate-900">
                          {item.score !== null ? `${item.score.toFixed(1)} / 10` : 'Chưa chấm'}
                        </span>
                        <p className="text-[11px] text-slate-400">
                          {item.correctAnswers}/{item.totalQuestions} đúng
                        </p>
                      </div>

                      <Link
                        to={`/tests/${item.testId}/results/${item.resultId}`}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Recommended Tests */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-teal-600" />
            <span>Bài kiểm tra đề xuất</span>
          </h2>

          <div className="space-y-4">
            {recentTests.map((t) => (
              <div key={t.id} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={t.skillType === 'LISTENING' ? 'success' : 'brand'}>{t.skillType}</Badge>
                  <span className="text-xs font-bold text-slate-500">{t.durationMinutes} phút</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm line-clamp-1 mb-3">{t.title}</h4>
                <Link
                  to={`/tests/${t.id}`}
                  className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  Làm bài kiểm tra <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
