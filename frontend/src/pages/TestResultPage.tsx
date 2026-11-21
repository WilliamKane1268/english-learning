import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Minus, ArrowLeft, Trophy, RefreshCw, BarChart3, Clock } from 'lucide-react';
import { testResultApi } from '@/api/testResultApi';
import { useAuth } from '@/context/AuthContext';
import type { TestResultDetailResponse } from '@/types/testResult';
import LoadingSpinner from '@/components/common/LoadingSpinner';

function ScoreRingChart({ scoreValue, size = 120 }: { scoreValue: number | null; size?: number }) {
  const displayScore = scoreValue ?? 0;
  const maxScore = 10;
  const percentage = Math.min(100, Math.max(0, (displayScore / maxScore) * 100));
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const strokeColor = displayScore >= 7 ? '#10b981' : displayScore >= 5 ? '#f59e0b' : '#ef4444';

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
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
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

export default function TestResultPage() {
  const { testId, resultId } = useParams<{ testId: string; resultId: string }>();
  const { accountId } = useAuth();
  const [testResultDetail, setTestResultDetail] = useState<TestResultDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!testId || !resultId || !accountId) return;
    testResultApi.getTestResultDetail(testId, resultId, accountId)
      .then(setTestResultDetail)
      .catch((error: any) => {
        setErrorMessage(error?.message ?? 'Could not load detailed test results.');
      })
      .finally(() => setIsLoading(false));
  }, [testId, resultId, accountId]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-slate-500 font-medium">Grading and loading score analysis...</p>
      </div>
    );
  }

  if (errorMessage || !testResultDetail) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-rose-600 text-lg font-medium mb-4">{errorMessage ?? 'Result not found.'}</p>
        <Link
          to="/history"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> View Test History
        </Link>
      </div>
    );
  }

  const finalScore = testResultDetail.score ?? 0;
  const accuracyPercentage = testResultDetail.totalQuestions > 0
    ? (testResultDetail.correctAnswers / testResultDetail.totalQuestions) * 100
    : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/history"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 mb-6 font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Test History
      </Link>

      {/* Score Summary Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 mb-8 shadow-xs text-center">
        <div className="flex justify-center mb-6">
          <ScoreRingChart scoreValue={finalScore} size={130} />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">{testResultDetail.title}</h1>
        <p className="text-slate-500 mb-6 font-medium">
          Answered {testResultDetail.correctAnswers} out of {testResultDetail.totalQuestions} questions correctly ({accuracyPercentage.toFixed(0)}%)
        </p>

        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase border mb-8 ${
          testResultDetail.status === 'COMPLETED'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-rose-50 text-rose-700 border-rose-200'
        }`}>
          {testResultDetail.status === 'COMPLETED' ? (
            <Trophy className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Clock className="w-3.5 h-3.5 text-rose-600" />
          )}
          {testResultDetail.status}
        </div>

        {/* Quick summary stat blocks */}
        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto border-t border-slate-100 pt-6">
          <div>
            <div className="text-2xl font-bold text-emerald-600">{testResultDetail.correctAnswers}</div>
            <div className="text-xs text-slate-500 font-medium">Correct</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-rose-600">
              {testResultDetail.totalQuestions - testResultDetail.correctAnswers}
            </div>
            <div className="text-xs text-slate-500 font-medium">Incorrect</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-indigo-600">{finalScore.toFixed(1)}</div>
            <div className="text-xs text-slate-500 font-medium">Band Score</div>
          </div>
        </div>
      </div>

      {/* Answer Review Section */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-900">Detailed Answer Review</h2>
        </div>
        <span className="text-xs text-slate-500 font-medium">
          {testResultDetail.questions.length} Questions Evaluated
        </span>
      </div>

      {/* Questions Breakdown */}
      <div className="space-y-4">
        {[...testResultDetail.questions]
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((questionResult, index) => {
            const isAnswerCorrect = questionResult.correct;
            const isAnswerSkipped = !questionResult.userAnswer || questionResult.userAnswer.trim() === '';

            return (
              <div
                key={questionResult.questionId}
                className={`bg-white rounded-2xl border-2 p-6 transition-all ${
                  isAnswerCorrect
                    ? 'border-emerald-200 bg-emerald-50/20'
                    : isAnswerSkipped
                    ? 'border-slate-200'
                    : 'border-rose-200 bg-rose-50/20'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-0.5">
                    {isAnswerCorrect ? (
                      <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    ) : isAnswerSkipped ? (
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
                        Question {index + 1}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                        isAnswerCorrect
                          ? 'bg-emerald-100 text-emerald-800'
                          : isAnswerSkipped
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {isAnswerCorrect ? 'Correct (+1)' : isAnswerSkipped ? 'Skipped (0)' : 'Incorrect (0)'}
                      </span>
                    </div>

                    <p className="text-slate-900 font-medium mb-4 leading-relaxed">
                      {questionResult.questionContent}
                    </p>

                    {/* Options list if multiple choice */}
                    {questionResult.options && questionResult.options.length > 0 && (
                      <div className="mb-4 grid sm:grid-cols-2 gap-2 text-xs">
                        {[...questionResult.options]
                          .sort((a, b) => a.orderIndex - b.orderIndex)
                          .map((option, optionIndex) => {
                            const optionLetter = String.fromCharCode(65 + optionIndex);
                            const isUserChoice = (questionResult.userAnswer ?? '').toUpperCase() === optionLetter;
                            const isCorrectChoice = (questionResult.correctAnswer ?? '').toUpperCase() === optionLetter;

                            return (
                              <div
                                key={option.id}
                                className={`p-2.5 rounded-lg border flex items-start gap-2 ${
                                  isCorrectChoice
                                    ? 'bg-emerald-50 border-emerald-300 font-semibold text-emerald-900'
                                    : isUserChoice
                                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                                    : 'bg-slate-50 border-slate-200 text-slate-600'
                                }`}
                              >
                                <span className="font-bold">{optionLetter}.</span>
                                <span>{option.optionContent}</span>
                              </div>
                            );
                          })}
                      </div>
                    )}

                    {/* User Answer vs Correct Answer */}
                    <div className="bg-white rounded-xl p-3 border border-slate-200 text-sm space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 w-32 flex-shrink-0 text-xs font-medium uppercase">
                          Your Answer:
                        </span>
                        <span className={`font-semibold ${
                          isAnswerCorrect
                            ? 'text-emerald-700'
                            : isAnswerSkipped
                            ? 'text-slate-400 italic'
                            : 'text-rose-600'
                        }`}>
                          {questionResult.userAnswer ?? 'Not answered'}
                        </span>
                      </div>

                      {!isAnswerCorrect && (
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 w-32 flex-shrink-0 text-xs font-medium uppercase">
                            Correct Answer:
                          </span>
                          <span className="font-bold text-emerald-700">{questionResult.correctAnswer}</span>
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
