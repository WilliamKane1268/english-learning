import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, ChevronLeft, ChevronRight, Send, AlertTriangle, ArrowLeft } from 'lucide-react';
import { testAttemptApi } from '@/api/testAttemptApi';
import { useAuth } from '@/context/AuthContext';
import type { TestAttemptResponse, QuestionForAttemptResponse } from '@/types/test';
import type { SubmitTestRequest } from '@/types/testResult';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';

function useCountdownTimer(startedAt: string | undefined, durationMinutes: number | undefined) {
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    if (!startedAt || !durationMinutes) return 3600;
    const deadlineTime = new Date(startedAt).getTime() + durationMinutes * 60 * 1000;
    return Math.max(0, Math.floor((deadlineTime - Date.now()) / 1000));
  });

  useEffect(() => {
    if (!startedAt || !durationMinutes) return;
    const deadlineTime = new Date(startedAt).getTime() + durationMinutes * 60 * 1000;

    const updateTimer = () => {
      const remaining = Math.max(0, Math.floor((deadlineTime - Date.now()) / 1000));
      setSecondsRemaining(remaining);
    };

    updateTimer();
    const timerInterval = setInterval(updateTimer, 1000);
    return () => clearInterval(timerInterval);
  }, [startedAt, durationMinutes]);

  const displayMinutes = Math.floor(secondsRemaining / 60);
  const displaySeconds = secondsRemaining % 60;
  const isExpiringSoon = secondsRemaining <= 300 && secondsRemaining > 0;
  const isTimeExpired = secondsRemaining === 0;

  return { displayMinutes, displaySeconds, isExpiringSoon, isTimeExpired, secondsRemaining };
}

function QuestionItemRenderer({
  question,
  savedAnswer,
  onSelectAnswer,
}: {
  question: QuestionForAttemptResponse;
  savedAnswer: string;
  onSelectAnswer: (questionId: string, answer: string) => void;
}) {
  const { questionType, options } = question;

  if (questionType === 'MULTIPLE_CHOICE') {
    const sortedOptions = [...options].sort((a, b) => a.orderIndex - b.orderIndex);
    return (
      <div className="space-y-3">
        {sortedOptions.map((option, optionIndex) => {
          const optionLetter = String.fromCharCode(65 + optionIndex);
          const isSelected = savedAnswer.toUpperCase() === optionLetter;
          return (
            <label
              key={option.id}
              className={`flex items-start gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/70 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name={question.questionId}
                value={optionLetter}
                checked={isSelected}
                onChange={() => onSelectAnswer(question.questionId, optionLetter)}
                className="mt-0.5 accent-indigo-600 w-4 h-4 cursor-pointer"
              />
              <div className="text-sm text-slate-800">
                <span className="font-bold text-indigo-700 mr-2">{optionLetter}.</span>
                {option.optionContent}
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
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/70 shadow-xs font-semibold'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name={question.questionId}
                value={choice}
                checked={isSelected}
                onChange={() => onSelectAnswer(question.questionId, choice)}
                className="accent-indigo-600 w-4 h-4 cursor-pointer"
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
        onChange={event => onSelectAnswer(question.questionId, event.target.value)}
        placeholder="Type your answer here..."
        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-colors"
      />
      <p className="text-xs text-slate-400 mt-1.5">For fill-in-the-blank or matching questions, enter exact response text.</p>
    </div>
  );
}

export default function TestAttemptPage() {
  const { testId, resultId } = useParams<{ testId: string; resultId: string }>();
  const navigate = useNavigate();
  const { accountId } = useAuth();

  const [testAttempt, setTestAttempt] = useState<TestAttemptResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswersMap, setUserAnswersMap] = useState<Record<string, string>>({});
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const autoSaveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { displayMinutes, displaySeconds, isExpiringSoon, isTimeExpired } = useCountdownTimer(
    testAttempt?.startedAt,
    testAttempt?.durationMinutes
  );

  useEffect(() => {
    if (!testId || !resultId || !accountId) return;
    setIsLoading(true);
    testAttemptApi.getTestAttempt(testId, resultId, accountId)
      .then(attemptResponse => {
        setTestAttempt(attemptResponse);
        const initialAnswers: Record<string, string> = {};
        attemptResponse.userAnswers.forEach(question => {
          initialAnswers[question.questionId] = '';
        });
        setUserAnswersMap(initialAnswers);
      })
      .catch((error: any) => {
        setErrorMessage(error?.message ?? 'Failed to load test attempt. The session may have concluded.');
      })
      .finally(() => setIsLoading(false));
  }, [testId, resultId, accountId]);

  const handleSelectAnswer = useCallback((questionId: string, answer: string) => {
    setUserAnswersMap(previousMap => ({ ...previousMap, [questionId]: answer }));
  }, []);

  const buildSubmissionPayload = useCallback((): SubmitTestRequest => ({
    answers: Object.entries(userAnswersMap)
      .filter(([, answerText]) => answerText.trim() !== '')
      .map(([questionId, answerText]) => ({ questionId, userAnswer: answerText.trim() })),
  }), [userAnswersMap]);

  // Periodic autosave every 30 seconds
  useEffect(() => {
    if (!testAttempt || !testId || !resultId || !accountId) return;
    autoSaveIntervalRef.current = setInterval(async () => {
      const payload = buildSubmissionPayload();
      if (payload.answers.length > 0) {
        try {
          await testAttemptApi.saveTestAnswers(testId, resultId, accountId, payload);
        } catch {
          // Silent background autosave
        }
      }
    }, 30_000);

    return () => {
      if (autoSaveIntervalRef.current) clearInterval(autoSaveIntervalRef.current);
    };
  }, [testAttempt, testId, resultId, accountId, buildSubmissionPayload]);

  const handleSubmitAttempt = useCallback(async () => {
    if (!testId || !resultId || !accountId || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const payload = buildSubmissionPayload();
      const resultResponse = await testAttemptApi.submitTestAttempt(testId, resultId, accountId, payload);
      navigate(`/tests/${testId}/results/${resultResponse.resultId}`, { replace: true });
    } catch (error: any) {
      setErrorMessage(error?.message ?? 'Submission failed. Please try again.');
      setIsSubmitting(false);
      setIsSubmitModalOpen(false);
    }
  }, [testId, resultId, accountId, isSubmitting, buildSubmissionPayload, navigate]);

  // Auto-submit when time expires
  useEffect(() => {
    if (isTimeExpired && testAttempt && !isSubmitting) {
      handleSubmitAttempt();
    }
  }, [isTimeExpired, testAttempt, isSubmitting, handleSubmitAttempt]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center gap-3">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-slate-500 font-medium">Entering test session...</p>
      </div>
    );
  }

  if (errorMessage || !testAttempt) {
    return (
      <div className="fixed inset-0 bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Test Session Error</h2>
        <p className="text-slate-600 max-w-md mb-6">{errorMessage ?? 'Test attempt session not found.'}</p>
        <button
          onClick={() => navigate(`/tests/${testId}`)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Test Overview
        </button>
      </div>
    );
  }

  const sortedQuestions = [...testAttempt.userAnswers].sort((a, b) => a.orderIndex - b.orderIndex);
  const currentQuestion = sortedQuestions[currentQuestionIndex] || sortedQuestions[0];
  const totalAnsweredCount = Object.values(userAnswersMap).filter(answer => answer.trim() !== '').length;

  return (
    <div className="fixed inset-0 bg-slate-100 flex flex-col z-50">
      {/* Session Top Bar */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between flex-shrink-0 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-lg text-xs tracking-wider uppercase">
            Test Attempt
          </span>
          <h1 className="font-semibold text-slate-900 truncate max-w-md">{testAttempt.title}</h1>
        </div>

        <div className={`flex items-center gap-2 font-mono text-base sm:text-lg font-bold px-3.5 py-1.5 rounded-xl border ${
          isExpiringSoon
            ? 'text-rose-600 border-rose-200 bg-rose-50 animate-pulse'
            : 'text-slate-700 border-slate-200 bg-slate-50'
        }`}>
          <Clock className={`w-4 h-4 ${isExpiringSoon ? 'text-rose-600' : 'text-slate-500'}`} />
          {String(displayMinutes).padStart(2, '0')}:{String(displaySeconds).padStart(2, '0')}
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsSubmitModalOpen(true)}
          disabled={isSubmitting}
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Submit Test</span>
        </Button>
      </header>

      {/* Main Body */}
      <div className="flex-1 overflow-hidden flex">
        {/* Question Palette Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 overflow-y-auto flex-shrink-0 p-5 hidden md:block">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Questions</span>
            <span className="text-xs font-semibold text-indigo-600">
              {totalAnsweredCount}/{sortedQuestions.length} completed
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {sortedQuestions.map((question, questionIndex) => {
              const isAnswered = (userAnswersMap[question.questionId] ?? '').trim() !== '';
              const isCurrent = questionIndex === currentQuestionIndex;
              return (
                <button
                  key={question.questionId}
                  onClick={() => setCurrentQuestionIndex(questionIndex)}
                  className={`h-9 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-200'
                      : isAnswered
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {questionIndex + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-md bg-indigo-600 inline-block" /> Current Question
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-md bg-emerald-100 border border-emerald-300 inline-block" /> Answered
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-md bg-slate-100 inline-block" /> Unanswered
            </div>
          </div>
        </aside>

        {/* Question Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-3xl mx-auto">
            {/* Mobile indicator */}
            <div className="md:hidden flex items-center justify-between bg-white px-4 py-2.5 rounded-xl border border-slate-200 mb-4 text-xs font-medium text-slate-600">
              <span>Question {currentQuestionIndex + 1} of {sortedQuestions.length}</span>
              <span className="text-indigo-600 font-semibold">{totalAnsweredCount} answered</span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Question {currentQuestionIndex + 1} of {sortedQuestions.length}
                </span>
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  {currentQuestion.questionType.replace(/_/g, ' ')}
                </span>
              </div>

              <p className="text-base sm:text-lg text-slate-900 font-medium mb-6 leading-relaxed">
                {currentQuestion.questionContent}
              </p>

              <QuestionItemRenderer
                question={currentQuestion}
                savedAnswer={userAnswersMap[currentQuestion.questionId] ?? ''}
                onSelectAnswer={handleSelectAnswer}
              />
            </div>

            {/* Stepper Navigation */}
            <div className="flex justify-between items-center mt-6">
              <button
                onClick={() => setCurrentQuestionIndex(index => Math.max(0, index - 1))}
                disabled={currentQuestionIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <div className="text-xs text-slate-400 font-medium">
                Autosaved to server
              </div>

              <button
                onClick={() => setCurrentQuestionIndex(index => Math.min(sortedQuestions.length - 1, index + 1))}
                disabled={currentQuestionIndex === sortedQuestions.length - 1}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Confirmation Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={() => !isSubmitting && setIsSubmitModalOpen(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 sm:p-8 max-w-sm w-full text-center z-10">
            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Submit Your Test?</h3>
            <p className="text-slate-600 text-sm mb-3">
              You have completed <strong>{totalAnsweredCount}</strong> of <strong>{sortedQuestions.length}</strong> questions.
            </p>
            {totalAnsweredCount < sortedQuestions.length && (
              <p className="text-amber-700 bg-amber-50 p-2.5 rounded-xl text-xs font-medium mb-4 border border-amber-200">
                Notice: {sortedQuestions.length - totalAnsweredCount} unanswered question(s) will be scored as incorrect.
              </p>
            )}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsSubmitModalOpen(false)}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-medium text-sm hover:bg-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Continue
              </button>
              <Button
                onClick={handleSubmitAttempt}
                isLoading={isSubmitting}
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
