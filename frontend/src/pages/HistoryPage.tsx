import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { testResultApi } from '@/api/testResultApi';
import { useAuth } from '@/context/AuthContext';
import type { TestResultResponse } from '@/types/testResult';
import {
  ArrowRight,
  RotateCcw,
  Calendar,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';

export default function HistoryPage() {
  const { accountId } = useAuth();
  const navigate = useNavigate();

  const [results, setResults] = useState<TestResultResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  const loadHistory = useCallback(async () => {
    if (!accountId) return;

    try {
      setLoading(true);
      setError(null);
      const res = await testResultApi.getMyTestResults(accountId, currentPage, pageSize);
      setResults(res.content || []);
      setTotalPages(res.totalPages || 0);
      setTotalElements(res.totalElements || 0);
    } catch (err: unknown) {
      console.error('Failed to load test history:', err);
      const apiErr = err as { message?: string };
      setError(apiErr?.message || 'Không thể tải lịch sử làm bài.');
    } finally {
      setLoading(false);
    }
  }, [accountId, currentPage]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Lịch sử làm bài</h1>
        <p className="mt-1 text-sm text-slate-500">
          Xem lại toàn bộ các lần làm bài kiểm tra, điểm số và phân tích đáp án chi tiết.
        </p>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-500">Đang tải lịch sử kết quả...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700 text-sm">
          {error}
        </div>
      ) : results.length === 0 ? (
        <EmptyState
          title="Chưa có lượt làm bài nào"
          description="Bạn chưa thực hiện bài kiểm tra nào. Hãy bắt đầu thử sức với các bài thi ngay hôm nay!"
          actionText="Đến thư viện bài thi"
          onAction={() => navigate('/tests')}
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-700">
              Tổng số lần làm bài: <strong className="text-indigo-600">{totalElements}</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-4 px-6">Bài kiểm tra</th>
                  <th className="py-4 px-6">Thời gian bắt đầu</th>
                  <th className="py-4 px-6">Điểm số</th>
                  <th className="py-4 px-6">Số câu đúng</th>
                  <th className="py-4 px-6">Trạng thái</th>
                  <th className="py-4 px-6 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {results.map((item) => (
                  <tr key={item.resultId} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6">
                      <span className="font-bold text-slate-900 block">{item.title}</span>
                      <span className="text-xs text-slate-400">ID: {item.resultId.slice(0, 8)}...</span>
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formatDate(item.startedAt)}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {item.score !== null ? (
                        <span className="font-black text-indigo-600 text-base">
                          {item.score.toFixed(1)} <span className="text-xs text-slate-400 font-normal">/ 100</span>
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Đang làm</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-xs font-semibold">
                      {item.correctAnswers} / {item.totalQuestions}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          item.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : item.status === 'IN_PROGRESS'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {item.status === 'COMPLETED' ? 'Hoàn thành' : item.status === 'IN_PROGRESS' ? 'Đang thi' : 'Hết giờ'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      {item.status === 'IN_PROGRESS' ? (
                        <button
                          onClick={() => navigate(`/tests/${item.testId}/exam/${item.resultId}`)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Tiếp tục thi
                        </button>
                      ) : (
                        <button
                          onClick={() => navigate(`/tests/${item.testId}/results/${item.resultId}`)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                        >
                          <span>Xem kết quả</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-500">
                Hiển thị trang {currentPage + 1} trên {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={currentPage === 0}
                  onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  Trước
                </button>
                <button
                  disabled={currentPage >= totalPages - 1}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
