import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { testAttemptApi } from '@/api/testAttemptApi';
import { testApi } from '@/api/testApi';
import { useAuth } from '@/context/AuthContext';
import type {
  TestAttemptResponse,
  TestContentResponse,
  TestResponse,
  QuestionForAttemptResponse,
} from '@/types/test';
import type { SubmitAnswerRequest } from '@/types/testResult';
import { isDocumentAiTest } from '@/utils/youtube';
import { AlertTriangle } from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import ThemeToggle from '@/components/common/ThemeToggle';
import ReadingExamLayout from '@/components/test/exam/ReadingExamLayout';
import ListeningExamLayout from '@/components/test/exam/ListeningExamLayout';
import WritingExamLayout from '@/components/test/exam/WritingExamLayout';
import SpeakingExamLayout from '@/components/test/exam/SpeakingExamLayout';

export default function TestAttemptPage() {
  const { testId, resultId } = useParams<{ testId: string; resultId: string }>();
  const navigate = useNavigate();
  const { accountId } = useAuth();

  const [attempt, setAttempt] = useState<TestAttemptResponse | null>(null);
  const [testDetail, setTestDetail] = useState<TestResponse | null>(null);
  const [testContents, setTestContents] = useState<TestContentResponse[]>([]);
  const [contentQuestionMap, setContentQuestionMap] = useState<
    Record<string, QuestionForAttemptResponse[]>
  >({});

  // Active Passage / Section tab
  const [activeTabIdx, setActiveTabIdx] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // User answers map: questionId -> answer string
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>(() => {
    if (!resultId) return {};
    try {
      const saved = localStorage.getItem(`el_exam_draft_${resultId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  // Review flags: questionId -> boolean
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});

  // Countdown timer
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [savingStatus, setSavingStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Document/PDF AI Test content visibility toggle (starts hidden until user turns it on)
  const [showDocumentContent, setShowDocumentContent] = useState(false);

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const questionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Load Attempt data
  useEffect(() => {
    if (!testId || !resultId || !accountId) return;

    let isMounted = true;
    async function loadAttemptData() {
      try {
        setLoading(true);
        setError(null);

        const [attemptData, testData, contentsData] = await Promise.all([
          testAttemptApi.getTestAttempt(testId!, resultId!, accountId),
          testApi.getTestById(testId!).catch(() => null),
          testApi.getContentsByTestId(testId!).catch(() => []),
        ]);

        if (!isMounted) return;

        setAttempt(attemptData);
        setTestDetail(testData);

        const sortedContents = [...contentsData].sort((a, b) => a.orderIndex - b.orderIndex);
        setTestContents(sortedContents);

        // Map questions strictly to each TestContent in order
        const qMap: Record<string, QuestionForAttemptResponse[]> = {};
        const allAttemptQuestions = attemptData.userAnswers || [];

        await Promise.all(
          sortedContents.map(async (content) => {
            try {
              const contentQs = await testApi.getQuestionsByContentId(content.id);
              const qIds = new Set(contentQs.map((q) => q.id));
              const matched = allAttemptQuestions.filter((aq) => qIds.has(aq.questionId));
              matched.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
              qMap[content.id] = matched;
            } catch {
              qMap[content.id] = [];
            }
          })
        );

        // Fallback if any question wasn't matched
        const matchedQIds = new Set(Object.values(qMap).flat().map((q) => q.questionId));
        const unassigned = allAttemptQuestions.filter((aq) => !matchedQIds.has(aq.questionId));
        if (unassigned.length > 0 && sortedContents.length > 0) {
          const firstContentId = sortedContents[0].id;
          qMap[firstContentId] = [...(qMap[firstContentId] || []), ...unassigned];
        }

        setContentQuestionMap(qMap);

        // Timer calculation
        const startTime = new Date(attemptData.startedAt).getTime();
        const durationMs = attemptData.durationMinutes * 60 * 1000;
        const endTime = startTime + durationMs;
        const remainingSec = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
        setTimeLeft(remainingSec);
      } catch (err: unknown) {
        console.error('Failed to load exam session:', err);
        const apiErr = err as { message?: string };
        if (isMounted) {
          setError(
            apiErr?.message ||
              'Không thể vào phòng thi. Phiên làm bài có thể đã hoàn thành hoặc hết hạn.'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadAttemptData();
    return () => {
      isMounted = false;
    };
  }, [testId, resultId, accountId]);

  // Flatten questions strictly in TestContent order so question numbering is continuous per part
  const orderedQuestions = useMemo(() => {
    const fromContents = testContents.flatMap((c) => contentQuestionMap[c.id] || []);
    if (fromContents.length > 0) return fromContents;
    return attempt?.userAnswers || [];
  }, [testContents, contentQuestionMap, attempt]);

  const totalQuestions = orderedQuestions.length;
  const answeredCount = Object.keys(userAnswers).filter((k) => !!userAnswers[k]?.trim()).length;

  // Save draft to backend + localStorage
  const saveDraftAnswers = useCallback(
    async (updatedAnswers: Record<string, string>) => {
      if (!testId || !resultId || !accountId) return;

      try {
        localStorage.setItem(`el_exam_draft_${resultId}`, JSON.stringify(updatedAnswers));
      } catch {
        // ignore storage quota errors
      }

      const answerList: SubmitAnswerRequest[] = Object.entries(updatedAnswers).map(
        ([qid, ans]) => ({
          questionId: qid,
          userAnswer: ans,
        })
      );

      if (answerList.length === 0) return;

      try {
        setSavingStatus('saving');
        await testAttemptApi.saveTestAnswers(testId, resultId, accountId, {
          answers: answerList,
        });
        setSavingStatus('saved');
        setTimeout(() => setSavingStatus('idle'), 2000);
      } catch (err) {
        console.warn('Draft auto-save notice:', err);
        setSavingStatus('idle');
      }
    },
    [testId, resultId, accountId]
  );

  const handleAnswerChange = (questionId: string, answerText: string) => {
    const updated = { ...userAnswers, [questionId]: answerText };
    setUserAnswers(updated);

    try {
      if (resultId) {
        localStorage.setItem(`el_exam_draft_${resultId}`, JSON.stringify(updated));
      }
    } catch {
      // ignore
    }

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveDraftAnswers(updated);
    }, 1200);
  };

  const toggleFlagQuestion = (questionId: string) => {
    setFlaggedQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  // Submit test handler
  const handleSubmitTest = useCallback(async () => {
    if (!testId || !resultId || !accountId) return;

    try {
      setIsSubmitting(true);
      const answerList: SubmitAnswerRequest[] = Object.entries(userAnswers).map(
        ([qid, ans]) => ({
          questionId: qid,
          userAnswer: ans,
        })
      );

      const res = await testAttemptApi.submitTestAttempt(testId, resultId, accountId, {
        answers: answerList,
      });

      try {
        localStorage.removeItem(`el_exam_draft_${resultId}`);
      } catch {
        // ignore
      }

      setConfirmSubmitOpen(false);
      navigate(`/tests/${testId}/results/${res.resultId}`, { replace: true });
    } catch (err: unknown) {
      console.error('Failed to submit test:', err);
      const apiErr = err as { message?: string };
      alert(apiErr?.message || 'Nộp bài thất bại. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  }, [testId, resultId, accountId, userAnswers, navigate]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) {
      if (timeLeft === 0 && !isSubmitting && attempt) {
        handleSubmitTest();
      }
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft, isSubmitting, attempt, handleSubmitTest]);

  const setQuestionRef = useCallback((questionId: string, el: HTMLDivElement | null) => {
    questionRefs.current[questionId] = el;
  }, []);

  const scrollToQuestion = useCallback((questionId: string, contentIdx: number) => {
    setActiveTabIdx(contentIdx);
    setTimeout(() => {
      const el = questionRefs.current[questionId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-700">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-600">
          Đang chuẩn bị phòng thi...
        </p>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-800 p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-lg">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Không thể tiếp tục phiên thi</h2>
          <p className="text-sm text-slate-500 mb-6">
            {error || 'Bài thi đã hoàn thành hoặc hết thời gian làm bài.'}
          </p>
          <button
            onClick={() => navigate('/tests')}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition cursor-pointer"
          >
            Quay về danh sách bài thi
          </button>
        </div>
      </div>
    );
  }

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const skillType = testDetail?.skillType || 'READING';
  const isDocAi = isDocumentAiTest(testDetail, testContents);

  const sharedProps = {
    testContents,
    contentQuestionMap,
    orderedQuestions,
    activeTabIdx,
    onSelectTab: setActiveTabIdx,
    userAnswers,
    flaggedQuestions,
    onAnswerChange: handleAnswerChange,
    onToggleFlag: toggleFlagQuestion,
    setQuestionRef,
    timeLeft,
    formatTime,
    onOpenSubmitModal: () => setConfirmSubmitOpen(true),
    onManualSave: () => saveDraftAnswers(userAnswers),
    onJumpToQuestion: scrollToQuestion,
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* TOP HEADER */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-30 px-6 py-2.5 flex items-center justify-between">
        <div className="flex-1 flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
            {skillType}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight text-center">
            {attempt.title}
          </h1>
          <button
            type="button"
            onClick={() => navigate('/tests')}
            className="text-xs px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 transition font-medium cursor-pointer"
          >
            Thoát
          </button>
        </div>

        <div className="flex-1 flex justify-end items-center gap-3">
          {savingStatus === 'saving' && (
            <span className="text-xs text-blue-600 font-medium animate-pulse">Đang lưu...</span>
          )}
          {savingStatus === 'saved' && (
            <span className="text-xs text-emerald-600 font-medium">Đã lưu bài</span>
          )}
          <ThemeToggle compact />
        </div>
      </header>

      {/* SKILL-SPECIFIC EXAM INTERFACE */}
      {skillType === 'LISTENING' ? (
        <ListeningExamLayout {...sharedProps} />
      ) : skillType === 'WRITING' ? (
        <WritingExamLayout {...sharedProps} />
      ) : skillType === 'SPEAKING' ? (
        <SpeakingExamLayout {...sharedProps} />
      ) : (
        <ReadingExamLayout
          {...sharedProps}
          isDocumentAi={isDocAi}
          showDocumentContent={showDocumentContent}
          onToggleDocumentContent={setShowDocumentContent}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmSubmitOpen}
        onClose={() => setConfirmSubmitOpen(false)}
        onConfirm={handleSubmitTest}
        isLoading={isSubmitting}
        title="Xác nhận nộp bài thi"
        message={`Bạn đã trả lời ${answeredCount}/${totalQuestions} câu hỏi. Khi nộp bài, hệ thống sẽ tự động chấm điểm bài thi của bạn. Bạn có muốn nộp ngay không?`}
        confirmText="Xác nhận nộp bài"
        cancelText="Tiếp tục làm bài"
        type="warning"
      />
    </div>
  );
}
