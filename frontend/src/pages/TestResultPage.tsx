import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { testResultApi } from '@/api/testResultApi';
import { useAuth } from '@/context/AuthContext';
import type { TestResultDetailResponse } from '@/types/testResult';
import {
  Trophy,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';

export default function TestResultPage() {
  const { testId, resultId } = useParams<{ testId: string; resultId: string }>();
  const navigate = useNavigate();
  const { accountId } = useAuth();

  const [result, setResult] = useState<TestResultDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!testId || !resultId || !accountId) return;

    let isMounted = true;
    async function loadResult() {
      try {
        setLoading(true);
        setError(null);
        const data = await testResultApi.getTestResultDetail(testId!, resultId!, accountId);
        if (isMounted) setResult(data);
      } catch (err: unknown) {
        console.error('Failed to load test result detail:', err);
        const apiErr = err as { message?: string };
        if (isMounted) setError(apiErr?.message || 'Không thể tải chi tiết kết quả bài thi.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadResult();
    return () => {
      isMounted = false;
    };
  }, [testId, resultId, accountId]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-500">Đang tổng hợp điểm số và phân tích kết quả...</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mb-4">
          <HelpCircle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Không tìm thấy kết quả bài thi</h2>
        <p className="text-sm text-slate-500 mb-6">{error || 'Kết quả này có thể chưa được chấm hoặc đã bị xóa.'}</p>
        <Button variant="primary" onClick={() => navigate('/tests')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại danh sách bài thi
        </Button>
      </div>
    );
  }

  const score = result.score !== null ? result.score : 0;
  const isPassed = score >= 50;
  const incorrectCount = result.totalQuestions - result.correctAnswers;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Top action button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/tests')}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại danh sách đề thi
        </button>

        <button
          onClick={() => navigate('/history')}
          className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
        >
          Xem lịch sử các lần thi
        </button>
      </div>

      {/* Main Score Hero Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-10 shadow-xs relative overflow-hidden text-center">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20 mb-6">
          <Trophy className="w-10 h-10" />
        </div>

        <span
          className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 ${
            isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
          }`}
        >
          {isPassed ? 'Đạt kết quả tốt' : 'Cần nỗ lực thêm'}
        </span>

        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          {result.title}
        </h1>

        <div className="my-6">
          <div className="inline-flex items-baseline gap-2">
            <span className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
              {score.toFixed(1)}
            </span>
            <span className="text-xl sm:text-2xl font-bold text-slate-400">/ 100</span>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-lg mx-auto pt-6 border-t border-slate-100">
          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-xs font-semibold text-slate-500">Số câu đúng</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-black text-lg text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
              <span>{result.correctAnswers} / {result.totalQuestions}</span>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-xs font-semibold text-slate-500">Số câu sai/bỏ qua</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-black text-lg text-rose-600">
              <XCircle className="w-4 h-4" />
              <span>{incorrectCount}</span>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-slate-50 p-4 rounded-2xl">
            <span className="text-xs font-semibold text-slate-500">Trạng thái</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-black text-lg text-indigo-600">
              <Clock className="w-4 h-4" />
              <span>{result.status}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-3">
          <Button variant="primary" onClick={() => navigate(`/tests/${testId}`)}>
            <RotateCcw className="w-4 h-4 mr-2" /> Làm lại bài thi
          </Button>
          <Button variant="outline" onClick={() => navigate('/')}>
            Về Dashboard
          </Button>
        </div>
      </div>

      {/* Detailed Question Answers Breakdown */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">Chi tiết đáp án & Phân tích câu hỏi</h2>
        </div>

        {result.questions?.length === 0 ? (
          <p className="text-sm text-slate-400">Không có dữ liệu phân tích chi tiết cho bài thi này.</p>
        ) : (
          <div className="space-y-6">
            {result.questions?.map((q, idx) => {
              const isCorrect = q.correct;
              const hasAnswered = !!q.userAnswer;

              return (
                <div
                  key={q.questionId}
                  className={`p-6 rounded-2xl border transition-all ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : 'border-rose-200 bg-rose-50/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                      Câu {idx + 1}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-md flex items-center gap-1 ${
                        isCorrect
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Đúng
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> {hasAnswered ? 'Sai' : 'Chưa làm'}
                        </>
                      )}
                    </span>
                  </div>

                  <p className="font-semibold text-slate-900 text-base mb-4 leading-relaxed">
                    {q.questionContent}
                  </p>

                  {/* Options List */}
                  <div className="space-y-2 mb-4">
                    {q.options?.map((opt, optIdx) => {
                      const letter = String.fromCharCode(65 + optIdx);
                      // Compare optionId or optionContent
                      const isUserChoice = q.userAnswer === opt.id || q.userAnswer === opt.optionContent;
                      const isTargetCorrect = q.correctAnswer === opt.id || q.correctAnswer === opt.optionContent;

                      let optClass = 'bg-white border-slate-200 text-slate-700';
                      if (isTargetCorrect) {
                        optClass = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold';
                      } else if (isUserChoice && !isCorrect) {
                        optClass = 'bg-rose-50 border-rose-300 text-rose-900 line-through';
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`p-3 rounded-xl border text-sm flex items-center justify-between ${optClass}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold shrink-0">
                              {letter}
                            </span>
                            <span>{opt.optionContent}</span>
                          </div>
                          {isTargetCorrect && (
                            <span className="text-xs font-bold text-emerald-600">Đáp án chuẩn</span>
                          )}
                          {isUserChoice && !isCorrect && (
                            <span className="text-xs font-bold text-rose-600">Lựa chọn của bạn</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
