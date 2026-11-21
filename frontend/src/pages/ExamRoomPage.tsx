import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, ChevronLeft, ChevronRight, Send, AlertTriangle, ArrowLeft } from 'lucide-react';
import { attemptApi } from '@/api/attemptApi';
import { useAuth } from '@/context/AuthContext';
import type { TestAttemptResponse, QuestionForAttemptResponse } from '@/types/test';
import type { SubmitTestRequest } from '@/types/result';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';

function useCountdown(startedAt: string | undefined, durationMinutes: number | undefined) {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    if (!startedAt || !durationMinutes) return 3600;
    const end = new Date(startedAt).getTime() + durationMinutes * 60 * 1000;
    return Math.max(0, Math.floor((end - Date.now()) / 1000));
  });

  useEffect(() => {
    if (!startedAt || !durationMinutes) return;
    const end = new Date(startedAt).getTime() + durationMinutes * 60 * 1000;
    const update = () => {
      const remaining = Math.max(0, Math.floor((end - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [startedAt, durationMinutes]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const isExpiring = secondsLeft <= 300 && secondsLeft > 0;
  const isExpired = secondsLeft === 0;

  return { minutes, seconds, isExpiring, isExpired, secondsLeft };
}

function QuestionRenderer({
  question,
  savedAnswer,
  onAnswer,
}: {
  question: QuestionForAttemptResponse;
  savedAnswer: string;
  onAnswer: (questionId: string, answer: string) => void;
}) {
  const { questionType, options } = question;

  if (questionType === 'MULTIPLE_CHOICE') {
    const sortedOptions = [...options].sort((a, b) => a.orderIndex - b.orderIndex);
    return (
      <div className="space-y-3">
        {sortedOptions.map((opt, idx) => {
          const letter = String.fromCharCode(65 + idx);
          const isSelected = savedAnswer.toUpperCase() === letter;
          return (
            <label
              key={opt.id}
              className={`flex items-start gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                isSelected ? 'border-indigo-600 bg-indigo-50/70 shadow-xs' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name={question.questionId}
                value={letter}
                checked={isSelected}
                onChange={() => onAnswer(question.questionId, letter)}
                className="mt-0.5 accent-indigo-600 w-4 h-4"
              />
              <div className="text-sm text-slate-800">
                <span className="font-bold text-indigo-700 mr-2">{letter}.</span>
                {opt.optionContent}
              </div>
            </label>
          );
        })}
      </div>
    );
  }

  if (questionType === 'TRUE_FALSE_NOT_GIVEN') {
    const choices = ['TRUE', 'FALSE', 'NOT GIVEN'];
    return (
      <div className="flex flex-col sm:flex-row gap-3">
        {choices.map(choice => {
          const isSelected = savedAnswer.toUpperCase() === choice;
          return (
            <label
              key={choice}
              className={`flex-1 flex items-center justify-center gap-2 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                isSelected ? 'border-indigo-600 bg-indigo-50/70 shadow-xs font-semibold' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name={question.questionId}
                value={choice}
                checked={isSelected}
                onChange={() => onAnswer(question.questionId, choice)}
                className="accent-indigo-600 w-4 h-4"
              />
              <span className="text-sm text-slate-800">{choice}</span>
            </label>
          );
        })}
      </div>
    );
  }

  return (
    <div>
      <input
        type="text"
        value={savedAnswer}
        onChange={e => onAnswer(question.questionId, e.target.value)}
        placeholder="Type your answer here..."
        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-colors"
      />
      <p className="text-xs text-slate-400 mt-1.5">For fill-in-the-blank or matching questions, enter exact text.</p>
    </div>
  );
}

export default function ExamRoomPage() {
  const { testId, resultId } = useParams<{ testId: string; resultId: string }>();
  const navigate = useNavigate();
  const { accountId } = useAuth();

  const [attempt, setAttempt] = useState<TestAttemptResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const autoSaveTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { minutes, seconds, isExpiring, isExpired } = useCountdown(
    attempt?.startedAt,
    attempt?.durationMinutes
  );

  useEffect(() => {
    if (!testId || !resultId || !accountId) return;
    setLoading(true);
    attemptApi.getAttempt(testId, resultId, accountId)
      .then(data => {
        setAttempt(data);
        const initial: Record<string, string> = {};
        data.userAnswers.forEach(q => { initial[q.questionId] = ''; });
        setAnswers(initial);
      })
      .catch((err) => {
        setError(err?.message ?? 'Failed to load test attempt. It may have already been completed.');
      })
      .finally(() => setLoading(false));
  }, [testId, resultId, accountId]);

  const handleAnswer = useCallback((questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  }, []);

  const buildAnswerPayload = useCallback((): SubmitTestRequest => ({
    answers: Object.entries(answers)
      .filter(([, v]) => v.trim() !== '')
      .map(([questionId, userAnswer]) => ({ questionId, userAnswer: userAnswer.trim() })),
  }), [answers]);

  // Periodic autosave
  useEffect(() => {
    if (!attempt || !testId || !resultId || !accountId) return;
    autoSaveTimerRef.current = setInterval(async () => {
      const payload = buildAnswerPayload();
      if (payload.answers.length > 0) {
        try {
          await attemptApi.saveAnswers(testId, resultId, accountId, payload);
        } catch {
          // Non-critical background error
        }
      }
    }, 30_000);

    return () => {
      if (autoSaveTimerRef.current) clearInterval(autoSaveTimerRef.current);
    };
  }, [attempt, testId, resultId, accountId, buildAnswerPayload]);

  const handleSubmit = useCallback(async () => {
    if (!testId || !resultId || !accountId || submitting) return;
    setSubmitting(true);
    try {
      const payload = buildAnswerPayload();
      const result = await attemptApi.submit(testId, resultId, accountId, payload);
      navigate(`/tests/${testId}/results/${result.resultId}`, { replace: true });
    } catch (err: any) {
      setError(err?.message ?? 'Submission failed. Please try again.');
      setSubmitting(false);
      setShowConfirm(false);
    }
  }, [testId, resultId, accountId, submitting, buildAnswerPayload, navigate]);

  useEffect(() => {
    if (isExpired && attempt && !submitting) {
      handleSubmit();
    }
  }, [isExpired, attempt, submitting, handleSubmit]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center gap-3">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-slate-500 font-medium">Entering exam room...</p>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="fixed inset-0 bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Exam Session Error</h2>
        <p className="text-slate-600 max-w-md mb-6">{error ?? 'Test attempt not found or already finished.'}</p>
        <button
          onClick={() => navigate(`/tests/${testId}`)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Test
        </button>
      </div>
    );
  }

  const questions = [...attempt.userAnswers].sort((a, b) => a.orderIndex - b.orderIndex);
  const currentQuestion = questions[currentIndex] || questions[0];
  const answeredCount = Object.values(answers).filter(v => v.trim() !== '').length;

  return (
    <div className="fixed inset-0 bg-slate-100 flex flex-col z-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between flex-shrink-0 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-lg text-xs tracking-wider uppercase">Exam</span>
          <h1 className="font-semibold text-slate-900 truncate max-w-md">{attempt.title}</h1>
        </div>

        <div className={`flex items-center gap-2 font-mono text-base sm:text-lg font-bold px-3 py-1.5 rounded-xl border ${
          isExpiring
            ? 'text-rose-600 border-rose-200 bg-rose-50 animate-pulse'
            : 'text-slate-700 border-slate-200 bg-slate-50'
        }`}>
          <Clock className={`w-4 h-4 ${isExpiring ? 'text-rose-600' : 'text-slate-500'}`} />
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowConfirm(true)}
          disabled={submitting}
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Submit Test</span>
        </Button>
      </header>

      {/* Main Body */}
      <div className="flex-1 overflow-hidden flex">
        {/* Sidebar Navigation */}
        <aside className="w-60 bg-white border-r border-slate-200 overflow-y-auto flex-shrink-0 p-5 hidden md:block">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Questions</span>
            <span className="text-xs font-semibold text-indigo-600">{answeredCount}/{questions.length} answered</span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {questions.map((q, idx) => {
              const answered = (answers[q.questionId] ?? '').trim() !== '';
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.questionId}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-9 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-200'
                      : answered
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-md bg-indigo-600 inline-block" /> Current
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-md bg-emerald-100 border border-emerald-300 inline-block" /> Answered
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-md bg-slate-100 inline-block" /> Unanswered
            </div>
          </div>
        </aside>

        {/* Question Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-3xl mx-auto">
            {/* Mobile progress summary */}
            <div className="md:hidden flex items-center justify-between bg-white px-4 py-2.5 rounded-xl border border-slate-200 mb-4 text-xs font-medium text-slate-600">
              <span>Question {currentIndex + 1} of {questions.length}</span>
              <span className="text-indigo-600 font-semibold">{answeredCount} answered</span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Question {currentIndex + 1}
                </span>
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  {currentQuestion.questionType.replace(/_/g, ' ')}
                </span>
              </div>

              <p className="text-base sm:text-lg text-slate-900 font-medium mb-6 leading-relaxed">
                {currentQuestion.questionContent}
              </p>

              <QuestionRenderer
                question={currentQuestion}
                savedAnswer={answers[currentQuestion.questionId] ?? ''}
                onAnswer={handleAnswer}
              />
            </div>

            {/* Previous / Next buttons */}
            <div className="flex justify-between items-center mt-6">
              <button
                onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <div className="text-xs text-slate-400">
                Autosaved to server
              </div>

              <button
                onClick={() => setCurrentIndex(i => Math.min(questions.length - 1, i + 1))}
                disabled={currentIndex === questions.length - 1}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={() => !submitting && setShowConfirm(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 sm:p-8 max-w-sm w-full text-center z-10">
            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Ready to Submit?</h3>
            <p className="text-slate-600 text-sm mb-3">
              You have completed <strong>{answeredCount}</strong> of <strong>{questions.length}</strong> questions.
            </p>
            {answeredCount < questions.length && (
              <p className="text-amber-700 bg-amber-50 p-2.5 rounded-xl text-xs font-medium mb-4 border border-amber-200">
                Notice: {questions.length - answeredCount} unanswered questions will be marked incorrect.
              </p>
            )}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={submitting}
                className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-medium text-sm hover:bg-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Continue
              </button>
              <Button
                onClick={handleSubmit}
                isLoading={submitting}
                className="flex-1 justify-center"
              >
                Submit Now
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
