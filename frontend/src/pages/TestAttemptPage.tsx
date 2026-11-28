import { useState, useEffect, useRef, useCallback } from 'react';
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
import {
  AlertTriangle,
  Play,
  Pause,
  Volume2,
  Settings,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function TestAttemptPage() {
  const { testId, resultId } = useParams<{ testId: string; resultId: string }>();
  const navigate = useNavigate();
  const { accountId } = useAuth();

  const [attempt, setAttempt] = useState<TestAttemptResponse | null>(null);
  const [testDetail, setTestDetail] = useState<TestResponse | null>(null);
  const [testContents, setTestContents] = useState<TestContentResponse[]>([]);
  const [contentQuestionMap, setContentQuestionMap] = useState<Record<string, QuestionForAttemptResponse[]>>({});

  // Active Passage / Section tab
  const [activeTabIdx, setActiveTabIdx] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // User answers map: questionId -> answer string
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  // Review flags: questionId -> boolean
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});

  // Countdown timer
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [savingStatus, setSavingStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Highlight toggle feature
  const [highlightEnabled, setHighlightEnabled] = useState(true);

  // Audio state for Listening
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioVolume, setAudioVolume] = useState(0.8);

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Question element refs for smooth scrolling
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

        if (isMounted) {
          setAttempt(attemptData);
          setTestDetail(testData);

          // Sort contents by orderIndex
          const sortedContents = [...contentsData].sort((a, b) => a.orderIndex - b.orderIndex);
          setTestContents(sortedContents);

          // Get questions by content
          const qMap: Record<string, QuestionForAttemptResponse[]> = {};
          const allAttemptQuestions = attemptData.userAnswers || [];

          // Query backend questions per content to match exactly
          await Promise.all(
            sortedContents.map(async (content) => {
              try {
                const contentQs = await testApi.getQuestionsByContentId(content.id);
                const qIds = new Set(contentQs.map((q) => q.id));
                const matched = allAttemptQuestions.filter((aq) => qIds.has(aq.questionId));
                // Sort by orderIndex
                matched.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
                qMap[content.id] = matched;
              } catch {
                qMap[content.id] = [];
              }
            })
          );

          // Fallback if some questions were not matched to any content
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
        }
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

  const allQuestions: QuestionForAttemptResponse[] = attempt?.userAnswers || [];
  const totalQuestions = allQuestions.length;
  const answeredCount = Object.keys(userAnswers).filter((k) => !!userAnswers[k]?.trim()).length;

  // Auto-save draft
  const saveDraftAnswers = useCallback(
    async (updatedAnswers: Record<string, string>) => {
      if (!testId || !resultId || !accountId) return;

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

  // Audio Player Events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setAudioCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setAudioDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [activeTabIdx]);

  const toggleAudioPlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(console.error);
      setIsPlaying(true);
    }
  };

  const handleAudioSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    setAudioCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleAudioVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = Number(e.target.value);
    setAudioVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  // Jump to Question
  const scrollToQuestion = (questionId: string, contentIdx: number) => {
    setActiveTabIdx(contentIdx);
    setTimeout(() => {
      const el = questionRefs.current[questionId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-700">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-600">
          Đang chuẩn bị đề thi chuẩn Cambridge IELTS...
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
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition"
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
  const isListening = skillType === 'LISTENING';
  const currentContent = testContents[activeTabIdx];
  const currentQuestions = currentContent ? contentQuestionMap[currentContent.id] || [] : [];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* 1. TOP HEADER (Cambridge IELTS Style) */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-30 px-6 py-2.5 flex items-center justify-between">
        <div className="flex-1" />
        <div className="flex items-center gap-3">
          <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight text-center">
            {attempt.title}
          </h1>
          <button
            onClick={() => navigate('/tests')}
            className="text-xs px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 transition font-medium"
          >
            Thoát
          </button>
        </div>
        <div className="flex-1 flex justify-end items-center gap-3">
          {savingStatus === 'saving' && <span className="text-xs text-blue-600 font-medium animate-pulse">Đang lưu...</span>}
          {savingStatus === 'saved' && <span className="text-xs text-emerald-600 font-medium">Đã lưu bài</span>}
        </div>
      </header>

      {/* 2. SUB-HEADER: HIGHLIGHT TOGGLE & TABS */}
      <div className="border-b border-slate-200 bg-slate-50/60 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          {/* Highlight toggle */}
          <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={highlightEnabled}
              onChange={(e) => setHighlightEnabled(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                highlightEnabled ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  highlightEnabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </div>
            <span>Highlight nội dung</span>
            <span className="text-slate-400 font-normal">ⓘ</span>
          </label>

          {/* Passage / Recording Tabs */}
          <div className="flex items-center gap-2">
            {testContents.map((content, idx) => {
              const isActive = activeTabIdx === idx;
              const defaultTabName = isListening ? `Recording ${idx + 1}` : `Passage ${idx + 1}`;
              return (
                <button
                  key={content.id}
                  onClick={() => setActiveTabIdx(idx)}
                  className={`px-4 py-1.5 rounded-md text-xs font-bold transition ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {content.title || defaultTabName}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* AUDIO PLAYER BAR (If Listening) */}
      {isListening && currentContent?.mediaUrl && (
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex items-center gap-4">
          <audio ref={audioRef} src={currentContent.mediaUrl} preload="metadata" />
          <button
            onClick={toggleAudioPlay}
            className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          {/* Audio Scrubber */}
          <input
            type="range"
            min={0}
            max={audioDuration || 100}
            value={audioCurrentTime}
            onChange={handleAudioSeek}
            className="flex-1 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />

          <span className="text-xs font-mono text-slate-600 shrink-0">
            {formatTime(Math.floor(audioCurrentTime))} / {formatTime(Math.floor(audioDuration || 0))}
          </span>

          {/* Volume */}
          <div className="flex items-center gap-2 text-slate-500">
            <Volume2 className="w-4 h-4" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audioVolume}
              onChange={handleAudioVolumeChange}
              className="w-20 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
          <button className="text-slate-400 hover:text-slate-600">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3. MAIN WORKSPACE (SPLIT LAYOUT: PASSAGE | QUESTIONS | RIGHT SIDEBAR) */}
      <div className="flex-1 flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
        {/* LEFT PANEL: PASSAGE TEXT (For Reading) OR SCRIPT/INSTRUCTIONS (For Listening) */}
        <div
          className={`${
            isListening ? 'lg:w-[45%]' : 'lg:w-[48%]'
          } p-6 sm:p-8 overflow-y-auto max-h-[calc(100vh-130px)] bg-white`}
        >
          {currentContent?.passageContent ? (
            <div className="prose max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4 font-serif">
              <h3 className="font-sans font-bold text-lg text-slate-900 border-b border-slate-100 pb-2">
                {currentContent.title}
              </h3>
              {currentContent.passageContent.split('\n\n').map((paragraph, pIdx) => (
                <p key={pIdx} className="text-justify">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-sm italic">
              Không có đoạn văn bài đọc cho phần này. Hãy lắng nghe và trả lời các câu hỏi bên phải.
            </div>
          )}
        </div>

        {/* MIDDLE PANEL: QUESTIONS OF CURRENT PASSAGE */}
        <div
          className={`${
            isListening ? 'lg:w-[35%]' : 'lg:w-[34%]'
          } p-6 sm:p-8 overflow-y-auto max-h-[calc(100vh-130px)] bg-slate-50/40`}
        >
          <div className="space-y-8">
            {currentQuestions.length > 0 ? (
              currentQuestions.map((q) => {
                const globalIndex = allQuestions.findIndex((item) => item.questionId === q.questionId) + 1;
                const userAns = userAnswers[q.questionId] || '';
                const isFlagged = !!flaggedQuestions[q.questionId];
                const qType = q.questionType || currentContent?.questionType || 'MULTIPLE_CHOICE';

                return (
                  <div
                    key={q.questionId}
                    ref={(el) => {
                      questionRefs.current[q.questionId] = el;
                    }}
                    className="space-y-3"
                  >
                    {/* Question Header & Content */}
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleFlagQuestion(q.questionId)}
                        className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition ${
                          isFlagged
                            ? 'bg-amber-400 text-white shadow-sm'
                            : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                        }`}
                        title="Bấm để đánh dấu câu hỏi review"
                      >
                        {globalIndex}
                      </button>

                      <div className="flex-1 text-sm font-medium text-slate-800 leading-snug pt-0.5">
                        {q.questionContent}
                      </div>
                    </div>

                    {/* Question Interactive Input */}
                    <div className="ml-10">
                      {qType === 'MULTIPLE_CHOICE' && q.options && q.options.length > 0 ? (
                        <div className="space-y-2">
                          {q.options.map((opt, oIdx) => {
                            const letter = String.fromCharCode(65 + oIdx);
                            const isSelected = userAns === opt.id || userAns === opt.optionContent;
                            return (
                              <label
                                key={opt.id}
                                className={`flex items-start gap-2.5 p-2 rounded-lg cursor-pointer transition text-sm ${
                                  isSelected ? 'bg-blue-50 text-blue-900 font-semibold' : 'hover:bg-slate-100/80 text-slate-700'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`question_${q.questionId}`}
                                  value={opt.id}
                                  checked={isSelected}
                                  onChange={() => handleAnswerChange(q.questionId, opt.id)}
                                  className="mt-0.5 text-blue-600 focus:ring-blue-500"
                                />
                                <span>
                                  <strong className="mr-1">{letter}.</strong> {opt.optionContent}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      ) : qType === 'TRUE_FALSE_NOT_GIVEN' ? (
                        <div className="space-y-2">
                          {['TRUE', 'FALSE', 'NOT GIVEN'].map((val) => {
                            const isSelected = userAns.toUpperCase() === val;
                            return (
                              <label
                                key={val}
                                className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer transition text-sm ${
                                  isSelected ? 'bg-blue-50 text-blue-900 font-semibold' : 'hover:bg-slate-100/80 text-slate-700'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`question_${q.questionId}`}
                                  value={val}
                                  checked={isSelected}
                                  onChange={() => handleAnswerChange(q.questionId, val)}
                                  className="text-blue-600 focus:ring-blue-500"
                                />
                                <span>{val}</span>
                              </label>
                            );
                          })}
                        </div>
                      ) : (
                        /* FILL_IN_THE_BLANK or OPEN_ENDED */
                        <div>
                          <input
                            type="text"
                            value={userAns}
                            onChange={(e) => handleAnswerChange(q.questionId, e.target.value)}
                            placeholder="Nhập câu trả lời..."
                            className="w-full sm:w-80 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-slate-400 text-sm">
                Chưa có câu hỏi nào trong phần này.
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: STICKY TIMER & QUESTION NUMBER MATRIX (EXACT CAMBRIDGE STYLE) */}
        <div className="lg:w-[18%] p-5 bg-white overflow-y-auto max-h-[calc(100vh-130px)] space-y-5">
          {/* Timer Display */}
          <div>
            <div className="text-xs text-slate-500 font-medium">Thời gian còn lại:</div>
            <div className="text-2xl font-black text-slate-800 tracking-tight mt-0.5">
              {timeLeft !== null ? formatTime(timeLeft) : '--:--'}
            </div>
          </div>

          {/* Submit Test Button */}
          <button
            type="button"
            onClick={() => setConfirmSubmitOpen(true)}
            className="w-full py-2 px-4 rounded border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white font-bold text-sm tracking-wide transition shadow-sm text-center"
          >
            NỘP BÀI
          </button>

          {/* Restore / Save link */}
          <div className="text-right">
            <button
              onClick={() => saveDraftAnswers(userAnswers)}
              className="text-xs text-rose-500 hover:text-rose-600 font-medium inline-flex items-center gap-1"
            >
              Khôi phục/lưu bài làm ▶
            </button>
          </div>

          {/* Notice */}
          <p className="text-[11px] text-amber-600 italic leading-snug">
            Chú ý: bạn có thể click vào số thứ tự câu hỏi trong bài để đánh dấu review
          </p>

          {/* Question Numbers Grouped by Passage / Section */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            {testContents.map((content, cIdx) => {
              const cQuestions = contentQuestionMap[content.id] || [];
              const groupName = isListening ? `Recording ${cIdx + 1}` : `Passage ${cIdx + 1}`;

              return (
                <div key={content.id} className="space-y-2">
                  <div className="text-xs font-bold text-slate-700">
                    {content.title || groupName}
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {cQuestions.map((q) => {
                      const globalIdx = allQuestions.findIndex((item) => item.questionId === q.questionId) + 1;
                      const hasAns = !!userAnswers[q.questionId]?.trim();
                      const isFlagged = !!flaggedQuestions[q.questionId];

                      let btnStyle = 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50';
                      if (isFlagged) {
                        btnStyle = 'border-amber-400 bg-amber-100 text-amber-800 font-bold';
                      } else if (hasAns) {
                        btnStyle = 'border-blue-500 bg-blue-600 text-white font-bold';
                      }

                      return (
                        <button
                          key={q.questionId}
                          type="button"
                          onClick={() => scrollToQuestion(q.questionId, cIdx)}
                          className={`h-7 border rounded text-xs flex items-center justify-center transition ${btnStyle}`}
                        >
                          {globalIdx}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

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
