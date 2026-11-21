import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Minus, ArrowLeft, Trophy, RefreshCw, BarChart3, Clock } from 'lucide-react';
import { attemptApi } from '@/api/attemptApi';
import { useAuth } from '@/context/AuthContext';
import type { TestResultDetailResponse } from '@/types/result';
import LoadingSpinner from '@/components/common/LoadingSpinner';

function ScoreRing({ score, size = 120 }: { score: number | null; size?: number }) {
  const displayScore = score ?? 0;
  const max = 10;
  const percentage = Math.min(100, Math.max(0, (displayScore / max) * 100));
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  const color = displayScore >= 7 ? '#10b981' : displayScore >= 5 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold text-slate-900">{displayScore.toFixed(1)}</span>
        <span className="text-xs font-semibold text-slate-400">/ 10</span>
      </div>
    </div>
  );
}

export default function ExamResultPage() {
  const { testId, resultId } = useParams<{ testId: string; resultId: string }>();
  const { accountId } = useAuth();
  const [result, setResult] = useState<TestResultDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!testId || !resultId || !accountId) return;
    attemptApi.getResultDetail(testId, resultId, accountId)
      .then(setResult)
      .catch((err) => {
        setError(err?.message ?? 'Could not load detailed results.');
      })
      .finally(() => setLoading(false));
  }, [testId, resultId, accountId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-slate-500 font-medium">Grading and loading score analysis...</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-rose-600 text-lg font-medium mb-4">{error ?? 'Result not found.'}</p>
        <Link
          to="/history"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> View History
        </Link>
      </div>
    );
  }

  const score = result.score ?? 0;
  const percentage = result.totalQuestions > 0 ? (result.correctAnswers / result.totalQuestions) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/history"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 mb-6 font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to History
      </Link>

      {/* Score Summary Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 mb-8 shadow-xs text-center">
        <div className="flex justify-center mb-6">
          <ScoreRing score={score} size={130} />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">{result.title}</h1>
        <p className="text-slate-500 mb-6 font-medium">
          Answered {result.correctAnswers} out of {result.totalQuestions} questions correctly ({percentage.toFixed(0)}%)
        </p>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase border mb-8 ${
          result.status === 'COMPLETED'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-rose-50 text-rose-700 border-rose-200'
        }">
          {result.status === 'COMPLETED' ? <Trophy className="w-3.5 h-3.5 text-emerald-600" /> : <Clock className="w-3.5 h-3.5 text-rose-600" />}
          {result.status}
        </div>

        {/* Quick stat blocks */}
        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto border-t border-slate-100 pt-6">
          <div>
            <div className="text-2xl font-bold text-emerald-600">{result.correctAnswers}</div>
            <div className="text-xs text-slate-500 font-medium">Correct</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-rose-600">{result.totalQuestions - result.correctAnswers}</div>
            <div className="text-xs text-slate-500 font-medium">Incorrect</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-indigo-600">{score.toFixed(1)}</div>
            <div className="text-xs text-slate-500 font-medium">Band Score</div>
          </div>
        </div>
      </div>

      {/* Question Details Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-900">Detailed Answer Review</h2>
        </div>
        <span className="text-xs text-slate-500">{result.questions.length} Questions Evaluated</span>
      </div>

      {/* Question List */}
      <div className="space-y-4">
        {[...result.questions]
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((q, idx) => {
            const isCorrect = q.correct;
            const isSkipped = !q.userAnswer || q.userAnswer.trim() === '';

            return (
              <div
                key={q.questionId}
                className={`bg-white rounded-2xl border-2 p-6 transition-all ${
                  isCorrect
                    ? 'border-emerald-200 bg-emerald-50/20'
                    : isSkipped
                    ? 'border-slate-200'
                    : 'border-rose-200 bg-rose-50/20'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-0.5">
                    {isCorrect ? (
                      <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    ) : isSkipped ? (
                      <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
                        <Minus className="w-4 h-4" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                        <XCircle className="w-4 h-4" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Question {idx + 1}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                        isCorrect
                          ? 'bg-emerald-100 text-emerald-800'
                          : isSkipped
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {isCorrect ? 'Correct (+1)' : isSkipped ? 'Skipped (0)' : 'Incorrect (0)'}
                      </span>
                    </div>

                    <p className="text-slate-900 font-medium mb-4 leading-relaxed">
                      {q.questionContent}
                    </p>

                    {/* Options list if multiple choice */}
                    {q.options && q.options.length > 0 && (
                      <div className="mb-4 grid sm:grid-cols-2 gap-2 text-xs">
                        {[...q.options]
                          .sort((a, b) => a.orderIndex - b.orderIndex)
                          .map((opt, oIdx) => {
                            const letter = String.fromCharCode(65 + oIdx);
                            const isUserChoice = (q.userAnswer ?? '').toUpperCase() === letter;
                            const isCorrectChoice = (q.correctAnswer ?? '').toUpperCase() === letter;

                            return (
                              <div
                                key={opt.id}
                                className={`p-2.5 rounded-lg border flex items-start gap-2 ${
                                  isCorrectChoice
                                    ? 'bg-emerald-50 border-emerald-300 font-semibold text-emerald-900'
                                    : isUserChoice
                                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                                    : 'bg-slate-50 border-slate-200 text-slate-600'
                                }`}
                              >
                                <span className="font-bold">{letter}.</span>
                                <span>{opt.optionContent}</span>
                              </div>
                            );
                          })}
                      </div>
                    )}

                    {/* Answer Comparison */}
                    <div className="bg-white rounded-xl p-3 border border-slate-200 text-sm space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 w-32 flex-shrink-0 text-xs font-medium uppercase">Your Answer:</span>
                        <span className={`font-semibold ${
                          isCorrect ? 'text-emerald-700' : isSkipped ? 'text-slate-400 italic' : 'text-rose-600'
                        }`}>
                          {q.userAnswer ?? 'Not answered'}
                        </span>
                      </div>

                      {!isCorrect && (
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 w-32 flex-shrink-0 text-xs font-medium uppercase">Correct Answer:</span>
                          <span className="font-bold text-emerald-700">{q.correctAnswer}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {/* Action Footer */}
      <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
        {testId && (
          <Link
            to={`/tests/${testId}`}
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white font-medium px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer shadow-xs"
          >
            <RefreshCw className="w-4 h-4" /> Retake Test
          </Link>
        )}
        <Link
          to="/tests"
          className="inline-flex items-center justify-center gap-2 bg-white border border-slate-300 text-slate-700 font-medium px-6 py-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer shadow-xs"
        >
          Explore More Tests
        </Link>
      </div>
    </div>
  );
}
