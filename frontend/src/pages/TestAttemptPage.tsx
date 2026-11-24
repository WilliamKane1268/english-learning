import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { testAttemptApi } from '@/api/testAttemptApi';
import { useAuth } from '@/context/AuthContext';
import type { TestAttemptResponse, QuestionForAttemptResponse } from '@/types/test';
import type { SubmitAnswerRequest } from '@/types/testResult';
import {
  Clock,
  Send,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Bookmark,
  Sparkles,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function TestAttemptPage() {
  const { testId, resultId } = useParams<{ testId: string; resultId: string }>();
  const navigate = useNavigate();
  const { accountId } = useAuth();

  const [attempt, setAttempt] = useState<TestAttemptResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Exam state
  const [currentIndex, setCurrentIndex] = useState(0);
  // Map questionId -> optionId or user answer string
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});

  // Countdown timer in seconds
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  // Auto-save debouncer ref
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load attempt data
  useEffect(() => {
    if (!testId || !resultId || !accountId) return;

    let isMounted = true;
    async function loadAttempt() {
      try {
        setLoading(true);
        setError(null);
        const data = await testAttemptApi.getTestAttempt(testId!, resultId!, accountId);

        if (isMounted) {
          setAttempt(data);

          // Calculate remaining seconds based on startedAt and durationMinutes
          const startTime = new Date(data.startedAt).getTime();
          const durationMs = data.durationMinutes * 60 * 1000;
          const endTime = startTime + durationMs;
          const remainingSec = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
          setTimeLeft(remainingSec);
        }
      } catch (err: unknown) {
        console.error('Failed to load exam session:', err);
        const apiErr = err as { message?: string };
        if (isMounted) {
          setError(apiErr?.message || 'Không thể vào phòng thi. Phiên làm bài có thể đã hoàn thành hoặc hết hạn.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadAttempt();
    return () => {
      isMounted = false;
    };
  }, [testId, resultId, accountId]);

  // Handle final submit function
  const handleSubmitTest = useCallback(async () => {
    if (!testId || !resultId || !accountId) return;

    try {
      setIsSubmitting(true);
      const answerList: SubmitAnswerRequest[] = Object.entries(userAnswers).map(([qid, ans]) => ({
        questionId: qid,
        userAnswer: ans,
      }));

      const res = await testAttemptApi.submitTestAttempt(testId, resultId, accountId, {
        answers: answerList,
      });

      setConfirmSubmitOpen(false);
      // Navigate to result summary
      navigate(`/tests/${testId}/results/${res.resultId}`, { replace: true });
    } catch (err: unknown) {
      console.error('Failed to submit test:', err);
      const apiErr = err as { message?: string };
      alert(apiErr?.message || 'Nộp bài thất bại. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  }, [testId, resultId, accountId, userAnswers, navigate]);

  // Countdown timer tick
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) {
      if (timeLeft === 0 && !isSubmitting && attempt) {
        // Auto submit when time runs out!
        handleSubmitTest();
      }
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft, isSubmitting, attempt, handleSubmitTest]);

  // Periodic auto save draft answers
  const saveDraftAnswers = useCallback(
    async (updatedAnswers: Record<string, string>) => {
      if (!testId || !resultId || !accountId) return;

      const answerList: SubmitAnswerRequest[] = Object.entries(updatedAnswers).map(([qid, ans]) => ({
        questionId: qid,
        userAnswer: ans,
      }));

      if (answerList.length === 0) return;

      try {
        await testAttemptApi.saveTestAnswers(testId, resultId, accountId, {
          answers: answerList,
        });
      } catch (err) {
        console.warn('Draft auto-save notice:', err);
      }
    },
    [testId, resultId, accountId]
  );

  const handleSelectOption = (questionId: string, optionIdOrContent: string) => {
    const updated = { ...userAnswers, [questionId]: optionIdOrContent };
    setUserAnswers(updated);

    // Debounce save answers to backend
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveDraftAnswers(updated);
    }, 1000);
  };

  const toggleFlagQuestion = (questionId: string) => {
    setFlaggedQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-300">Đang khởi tạo đề thi và kết nối phòng thi...</p>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white p-4">
        <div className="max-w-md w-full bg-slate-800 border border-slate-700 rounded-3xl p-8 text-center shadow-2xl">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Không thể tiếp tục phiên thi</h2>
          <p className="text-sm text-slate-400 mb-6">{error || 'Bài thi đã hoàn thành hoặc hết thời gian làm bài.'}</p>
          <Button variant="primary" className="w-full justify-center" onClick={() => navigate('/tests')}>
            Quay về danh sách bài thi
          </Button>
        </div>
      </div>
    );
  }

  const questions: QuestionForAttemptResponse[] = attempt.userAnswers || [];
  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(userAnswers).length;

  // Format countdown string
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Exam Header */}
      <header className="sticky top-0 z-40 bg-slate-800/90 backdrop-blur-md border-b border-slate-700/80 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-black">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-white truncate max-w-[200px] sm:max-w-md">
              {attempt.title}
            </h1>
            <p className="text-[11px] text-slate-400">
              Đã trả lời: <span className="text-indigo-400 font-bold">{answeredCount}</span>/{totalQuestions} câu
            </p>
          </div>
        </div>

        {/* Timer & Submit button */}
        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-mono font-bold text-sm sm:text-base ${
              timeLeft !== null && timeLeft <= 300
                ? 'bg-red-500/10 border-red-500/30 text-red-400 animate-pulse'
                : 'bg-slate-700/60 border-slate-600 text-amber-300'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{timeLeft !== null ? formatTime(timeLeft) : '--:--'}</span>
          </div>

          <button
            type="button"
            onClick={() => setConfirmSubmitOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-950/20 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Nộp bài</span>
          </button>
        </div>
      </header>

      {/* Main Exam Room Layout */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 gap-6">
        {/* Left Column: Active Question Workspace */}
        <div className="flex-1 flex flex-col justify-between bg-slate-800/60 border border-slate-700/80 rounded-3xl p-6 sm:p-8 backdrop-blur-md">
          {currentQuestion ? (
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/80 mb-6">
                <span className="text-sm font-bold text-indigo-400 uppercase tracking-wider">
                  Câu hỏi {currentIndex + 1} / {totalQuestions}
                </span>

                <button
                  type="button"
                  onClick={() => toggleFlagQuestion(currentQuestion.questionId)}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                    flaggedQuestions[currentQuestion.questionId]
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-slate-700/50 text-slate-400 border-slate-600 hover:text-slate-200'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5 fill-current" />
                  <span>{flaggedQuestions[currentQuestion.questionId] ? 'Đã đánh dấu xem lại' : 'Đánh dấu câu này'}</span>
                </button>
              </div>

              {/* Question Content */}
              <div className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed mb-8">
                {currentQuestion.questionContent}
              </div>

              {/* Multiple Choice Options (No correct answer displayed!) */}
              <div className="space-y-3.5">
                {currentQuestion.options?.map((opt, optIdx) => {
                  const isSelected = userAnswers[currentQuestion.questionId] === opt.id;
                  const letter = String.fromCharCode(65 + optIdx); // A, B, C, D

                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleSelectOption(currentQuestion.questionId, opt.id)}
                      className={`p-4 rounded-2xl border transition-all duration-200 flex items-center gap-4 cursor-pointer group ${
                        isSelected
                          ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md'
                          : 'bg-slate-700/40 border-slate-700/80 text-slate-200 hover:bg-slate-700/70 hover:border-slate-600'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-600/50 text-slate-300 group-hover:bg-slate-600'
                        }`}
                      >
                        {letter}
                      </div>
                      <span className="text-sm sm:text-base font-medium flex-1">{opt.optionContent}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">Không có câu hỏi trong đề này.</div>
          )}

          {/* Bottom Question Stepper Controls */}
          <div className="mt-8 pt-6 border-t border-slate-700/80 flex items-center justify-between">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 text-sm font-semibold hover:bg-slate-700/80 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Câu trước
            </button>

            <button
              type="button"
              disabled={currentIndex >= totalQuestions - 1}
              onClick={() => setCurrentIndex((idx) => Math.min(totalQuestions - 1, idx + 1))}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 text-sm font-semibold hover:bg-slate-700/80 disabled:opacity-40 cursor-pointer"
            >
              Câu tiếp theo <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Question Navigator Palette */}
        <div className="lg:w-80 bg-slate-800/60 border border-slate-700/80 rounded-3xl p-6 backdrop-blur-md flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">Danh sách câu hỏi</h3>
            <p className="text-xs text-slate-400 mt-0.5">Bấm vào số để chuyển nhanh tới câu hỏi</p>
          </div>

          {/* Indicators Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pb-4 border-b border-slate-700/80 mb-4">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-indigo-600 block" />
              <span>Đã làm</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-slate-700 border border-slate-600 block" />
              <span>Chưa làm</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-amber-500 block" />
              <span>Đánh dấu</span>
            </div>
          </div>

          {/* Grid buttons */}
          <div className="grid grid-cols-5 gap-2.5 overflow-y-auto max-h-[350px] pr-1">
            {questions.map((q, idx) => {
              const isAnswered = !!userAnswers[q.questionId];
              const isCurrent = idx === currentIndex;
              const isFlagged = !!flaggedQuestions[q.questionId];

              let bgClasses = 'bg-slate-700/60 text-slate-300 border-slate-700';
              if (isCurrent) {
                bgClasses = 'ring-2 ring-indigo-400 bg-indigo-600 text-white font-black';
              } else if (isFlagged) {
                bgClasses = 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold';
              } else if (isAnswered) {
                bgClasses = 'bg-indigo-600 text-white font-bold';
              }

              return (
                <button
                  key={q.questionId}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-10 rounded-xl border flex items-center justify-center text-xs transition-all cursor-pointer ${bgClasses}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Progress Box */}
          <div className="mt-auto pt-6 border-t border-slate-700/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Tiến độ bài thi</span>
              <span className="font-bold text-white">
                {Math.round((answeredCount / (totalQuestions || 1)) * 100)}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 rounded-full transition-all duration-300"
                style={{ width: `${(answeredCount / (totalQuestions || 1)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Submit Modal */}
      <ConfirmationModal
        isOpen={confirmSubmitOpen}
        onClose={() => setConfirmSubmitOpen(false)}
        onConfirm={handleSubmitTest}
        isLoading={isSubmitting}
        title="Xác nhận nộp bài thi"
        message={`Bạn đã hoàn thành ${answeredCount}/${totalQuestions} câu hỏi. Bạn có chắc chắn muốn nộp bài ngay bây giờ không?`}
        confirmText="Nộp bài ngay"
        cancelText="Tiếp tục làm bài"
        type="warning"
      />
    </div>
  );
}
