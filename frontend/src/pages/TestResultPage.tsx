import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { testResultApi } from '@/api/testResultApi';
import { testApi } from '@/api/testApi';
import { vocabularyApi } from '@/api/vocabularyApi';
import { useAuth } from '@/context/AuthContext';
import type { TestResultDetailResponse, QuestionResultDetailResponse } from '@/types/testResult';
import type { TestResponse, TestContentResponse } from '@/types/test';
import type { FlashCardResponse } from '@/types/vocabulary';
import { extractYoutubeVideoId } from '@/utils/youtube';
import {
  normalizeHighlightedText,
  countWords,
  extractExampleSentence,
  lookupVocabularyDetails,
} from '@/utils/dictionary';
import {
  Trophy,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  HelpCircle,
  BookOpen,
  Headphones,
  FileText,
  ChevronDown,
  ChevronUp,
  Highlighter,
  FolderOpen,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';

interface HighlightNotice {
  type: 'success' | 'info' | 'warning' | 'error';
  text: string;
}

export default function TestResultPage() {
  const { testId, resultId } = useParams<{ testId: string; resultId: string }>();
  const navigate = useNavigate();
  const { accountId } = useAuth();

  const [result, setResult] = useState<TestResultDetailResponse | null>(null);
  const [testDetail, setTestDetail] = useState<TestResponse | null>(null);
  const [testContents, setTestContents] = useState<TestContentResponse[]>([]);
  const [contentQuestionMap, setContentQuestionMap] = useState<
    Record<string, QuestionResultDetailResponse[]>
  >({});
  const [activeContentIdx, setActiveContentIdx] = useState(0);
  const [showReferencePanel, setShowReferencePanel] = useState(true);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Highlight-to-FlashCard state
  const [highlightMode, setHighlightMode] = useState(false);
  const [targetFolderId, setTargetFolderId] = useState<string | null>(null);
  const [savedCards, setSavedCards] = useState<FlashCardResponse[]>([]);
  const [savingHighlight, setSavingHighlight] = useState(false);
  const [highlightNotice, setHighlightNotice] = useState<HighlightNotice | null>(null);

  // Locks against rapid double-click / concurrent duplicate creation
  const pendingWordsRef = useRef<Set<string>>(new Set());
  const folderCreationPromiseRef = useRef<Promise<string> | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotice = (notice: HighlightNotice) => {
    setHighlightNotice(notice);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setHighlightNotice(null), 4500);
  };

  useEffect(() => {
    if (!testId || !resultId || !accountId) return;

    let isMounted = true;
    async function loadResult() {
      try {
        setLoading(true);
        setError(null);

        const [data, testData, contentsData, folders] = await Promise.all([
          testResultApi.getTestResultDetail(testId!, resultId!, accountId),
          testApi.getTestById(testId!).catch(() => null),
          testApi.getContentsByTestId(testId!).catch(() => []),
          vocabularyApi.getVocabularyFolders(accountId).catch(() => []),
        ]);

        if (!isMounted) return;

        setResult(data);
        setTestDetail(testData);

        const sortedContents = [...contentsData].sort((a, b) => a.orderIndex - b.orderIndex);
        setTestContents(sortedContents);

        // Check if a Vocabulary Folder named after this test already exists
        const targetName = (data.title || testData?.title || '').trim().toLowerCase();
        const existingFolder = folders.find(
          (f) => f.folderName.trim().toLowerCase() === targetName
        );
        if (existingFolder) {
          setTargetFolderId(existingFolder.id);
          const cards = await vocabularyApi
            .getFlashCards(accountId, existingFolder.id)
            .catch(() => []);
          if (isMounted) setSavedCards(cards);
        }

        // Map result questions strictly to their TestContents in order
        const qMap: Record<string, QuestionResultDetailResponse[]> = {};
        const resultQuestions = data.questions || [];

        await Promise.all(
          sortedContents.map(async (content) => {
            try {
              const contentQs = await testApi.getQuestionsByContentId(content.id);
              const qIds = new Set(contentQs.map((q) => q.id));
              const matched = resultQuestions.filter((rq) => qIds.has(rq.questionId));
              matched.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
              qMap[content.id] = matched;
            } catch {
              qMap[content.id] = [];
            }
          })
        );

        if (isMounted) {
          setContentQuestionMap(qMap);
        }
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
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, [testId, resultId, accountId]);

  // Ensure folder with test title exists (with concurrency lock)
  const ensureTargetFolder = async (): Promise<string> => {
    if (targetFolderId) return targetFolderId;
    if (folderCreationPromiseRef.current) return folderCreationPromiseRef.current;

    const folderTitle = (result?.title || testDetail?.title || 'Test Vocabulary').trim();
    folderCreationPromiseRef.current = (async () => {
      const folders = await vocabularyApi.getVocabularyFolders(accountId).catch(() => []);
      const existing = folders.find(
        (f) => f.folderName.trim().toLowerCase() === folderTitle.toLowerCase()
      );
      if (existing) {
        setTargetFolderId(existing.id);
        return existing.id;
      }
      const created = await vocabularyApi.createVocabularyFolder(accountId, {
        folderName: folderTitle,
      });
      setTargetFolderId(created.id);
      return created.id;
    })();

    try {
      return await folderCreationPromiseRef.current;
    } finally {
      folderCreationPromiseRef.current = null;
    }
  };

  // Handle text highlight inside passage/transcript
  const handlePassageHighlight = async (passageText: string) => {
    if (!highlightMode || !accountId) return;

    const selection = window.getSelection();
    const rawSelection = selection ? selection.toString() : '';
    const cleaned = normalizeHighlightedText(rawSelection);

    // Clear selection right away so double-clicks don't re-trigger
    if (selection && cleaned) {
      selection.removeAllRanges();
    }

    if (!cleaned) return;

    const wordsCount = countWords(cleaned);
    if (wordsCount === 0) return;

    // Limit to max 3 words
    if (wordsCount > 3) {
      showNotice({
        type: 'warning',
        text: `Chỉ lưu tối đa 3 chữ mỗi lần highlight (bạn đã chọn ${wordsCount} chữ).`,
      });
      return;
    }

    const normalizedKey = cleaned.toLowerCase();

    // Check duplicates in already-saved cards OR currently in-flight saves
    const alreadyExists = savedCards.some(
      (card) => card.word.trim().toLowerCase() === normalizedKey
    );
    if (alreadyExists || pendingWordsRef.current.has(normalizedKey)) {
      showNotice({
        type: 'info',
        text: `Từ "${cleaned}" đã được lưu trước đó — không tạo bản trùng lặp.`,
      });
      return;
    }

    pendingWordsRef.current.add(normalizedKey);
    setSavingHighlight(true);

    try {
      const folderId = await ensureTargetFolder();

      // Re-verify against backend cards in case folder existed before page load
      const existingCards = await vocabularyApi.getFlashCards(accountId, folderId).catch(() => []);
      const existsInBackend = existingCards.find(
        (c) => c.word.trim().toLowerCase() === normalizedKey
      );
      if (existsInBackend) {
        setSavedCards(existingCards);
        showNotice({
          type: 'info',
          text: `Từ "${cleaned}" đã có trong thư mục "${result?.title}".`,
        });
        return;
      }

      // Auto-lookup Vietnamese meaning, audio, and extract context sentence from passage
      const contextSentence = extractExampleSentence(passageText, cleaned);
      const { meaning, audioUrl, fallbackExample } = await lookupVocabularyDetails(cleaned);

      const newCard = await vocabularyApi.createFlashCard(accountId, folderId, {
        word: cleaned,
        meaning,
        example: contextSentence || fallbackExample || undefined,
        audioUrl,
      });

      setSavedCards((prev) => {
        if (prev.some((c) => c.word.trim().toLowerCase() === normalizedKey)) return prev;
        return [...prev, newCard];
      });

      showNotice({
        type: 'success',
        text: `Đã lưu "${cleaned}" (${meaning}) vào thư mục FlashCard "${result?.title}"!`,
      });
    } catch (err) {
      console.error('Failed to save highlighted flashcard:', err);
      showNotice({
        type: 'error',
        text: 'Không thể lưu từ vựng này. Vui lòng thử lại.',
      });
    } finally {
      pendingWordsRef.current.delete(normalizedKey);
      setSavingHighlight(false);
    }
  };

  // Highlight saved words visually in the passage paragraphs
  const savedWordRegex = useMemo(() => {
    const words = savedCards
      .map((c) => c.word.trim())
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
    if (words.length === 0) return null;
    const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
  }, [savedCards]);

  const renderHighlightedParagraph = (paragraph: string) => {
    if (!savedWordRegex) return paragraph;
    const parts = paragraph.split(savedWordRegex);
    return parts.map((part, idx) => {
      if (idx % 2 === 1) {
        return (
          <mark
            key={idx}
            className="bg-amber-200/90 text-amber-950 px-1 py-0.5 rounded font-semibold"
          >
            {part}
          </mark>
        );
      }
      return part;
    });
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-500">
          Đang tổng hợp điểm số và phân tích kết quả...
        </p>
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
        <p className="text-sm text-slate-500 mb-6">
          {error || 'Kết quả này có thể chưa được chấm hoặc đã bị xóa.'}
        </p>
        <Button variant="primary" onClick={() => navigate('/tests')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại danh sách bài thi
        </Button>
      </div>
    );
  }

  const score = result.score !== null ? result.score : 0;
  const isPassed = score >= 5.0;
  const incorrectCount = Math.max(0, result.totalQuestions - result.correctAnswers);
  const skillType = testDetail?.skillType || 'READING';

  // Flatten questions ordered strictly by TestContent order so numbering matches the exam
  const orderedFromContents = testContents.flatMap((c) => contentQuestionMap[c.id] || []);
  const orderedIds = new Set(orderedFromContents.map((q) => q.questionId));
  const remainingQuestions = (result.questions || []).filter((q) => !orderedIds.has(q.questionId));
  const orderedQuestions = [...orderedFromContents, ...remainingQuestions];

  const activeContent = testContents[activeContentIdx];
  const activeYoutubeId = extractYoutubeVideoId(activeContent?.mediaUrl);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300 pb-12">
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
          className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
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
            <span className="text-xl sm:text-2xl font-bold text-slate-400">/ 10</span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Quy đổi theo thang điểm 10 chuẩn ({result.correctAnswers}/{result.totalQuestions} câu đúng)
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-lg mx-auto pt-6 border-t border-slate-100">
          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-xs font-semibold text-slate-500">Số câu đúng</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-black text-lg text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {result.correctAnswers} / {result.totalQuestions}
              </span>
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

      {/* REFERENCE PASSAGE / LISTENING TRANSCRIPT / PROMPT SECTION + HIGHLIGHT-TO-FLASHCARD */}
      {testContents.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-6 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70 border-b border-slate-200/70">
            <button
              type="button"
              onClick={() => setShowReferencePanel((prev) => !prev)}
              className="flex items-center gap-3 text-left cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                {skillType === 'LISTENING' ? (
                  <Headphones className="w-5 h-5" />
                ) : skillType === 'READING' ? (
                  <BookOpen className="w-5 h-5" />
                ) : (
                  <FileText className="w-5 h-5" />
                )}
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors flex items-center gap-2">
                  <span>
                    {skillType === 'LISTENING'
                      ? 'Transcript (Nội dung bài nghe) - Đối chiếu sau khi nộp bài'
                      : skillType === 'READING'
                      ? 'Nội dung bài đọc (Reading Passage) - Đối chiếu đáp án'
                      : 'Đề bài & Nội dung tham khảo'}
                  </span>
                  {showReferencePanel ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </h2>
                <p className="text-xs text-slate-500">
                  Xem lại đoạn văn gốc và đối chiếu đáp án từng câu hỏi
                </p>
              </div>
            </button>

            {/* Highlight to FlashCard Toggle Button */}
            {showReferencePanel && activeContent?.passageContent && (
              <button
                type="button"
                onClick={() => setHighlightMode((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  highlightMode
                    ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50 hover:border-amber-300'
                }`}
              >
                <Highlighter className="w-4 h-4" />
                <span>{highlightMode ? 'Đang bật Highlight (Bôi đen từ)' : 'Highlight lưu FlashCard'}</span>
              </button>
            )}
          </div>

          {showReferencePanel && (
            <div className="p-6 space-y-5">
              {/* Highlight Mode Guidance Banner */}
              {highlightMode && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Highlighter className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      <strong>Chế độ Highlight đang bật:</strong> Bôi đen (kéo chuột) từ hoặc cụm từ tối đa{' '}
                      <strong>3 chữ</strong> trong đoạn văn bên dưới để lưu ngay thành FlashCard vào thư mục{' '}
                      <strong>"{result.title}"</strong>.
                    </span>
                  </div>
                  {savingHighlight && (
                    <span className="font-bold text-amber-700 animate-pulse">Đang lưu FlashCard...</span>
                  )}
                </div>
              )}

              {/* Toast Feedback Notice */}
              {highlightNotice && (
                <div
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                    highlightNotice.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : highlightNotice.type === 'warning'
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : highlightNotice.type === 'error'
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-blue-50 border-blue-200 text-blue-800'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{highlightNotice.text}</span>
                </div>
              )}

              {/* Part / Passage / Recording Tabs */}
              {testContents.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {testContents.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveContentIdx(idx)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        activeContentIdx === idx
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {c.title || `Phần ${idx + 1}`}
                    </button>
                  ))}
                </div>
              )}

              {activeContent && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-base font-bold text-slate-900">{activeContent.title}</h3>
                    {activeContent.questionType && (
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {activeContent.questionType}
                      </span>
                    )}
                  </div>

                  {/* YouTube Embed if present */}
                  {activeYoutubeId && (
                    <div className="aspect-video w-full max-w-2xl rounded-2xl overflow-hidden border border-slate-200 bg-black">
                      <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${activeYoutubeId}`}
                        title={activeContent.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}

                  {/* Standard Audio if present & not YouTube */}
                  {!activeYoutubeId && activeContent.mediaUrl && (
                    <audio controls src={activeContent.mediaUrl} className="w-full max-w-xl" />
                  )}

                  {/* Passage / Transcript text with Highlight-on-select */}
                  {activeContent.passageContent ? (
                    <div
                      onMouseUp={() => handlePassageHighlight(activeContent.passageContent || '')}
                      className={`p-5 rounded-2xl border text-slate-700 text-sm sm:text-base leading-relaxed font-serif space-y-3 max-h-96 overflow-y-auto transition-colors ${
                        highlightMode
                          ? 'bg-amber-50/20 border-amber-300 selection:bg-amber-300 selection:text-amber-950 cursor-text'
                          : 'bg-slate-50 border-slate-200/80'
                      }`}
                    >
                      {activeContent.passageContent.split('\n\n').map((para, pIdx) => (
                        <p key={pIdx} className="text-justify">
                          {renderHighlightedParagraph(para)}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic">
                      Không có văn bản đính kèm cho phần này.
                    </p>
                  )}

                  {/* Saved FlashCards in Test Folder Summary */}
                  {savedCards.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                          <FolderOpen className="w-4 h-4 text-amber-600" />
                          <span>
                            Từ vựng đã lưu vào thư mục "{result.title}" ({savedCards.length} từ):
                          </span>
                        </div>
                        {targetFolderId && (
                          <Link
                            to={`/vocabulary/folders/${targetFolderId}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                          >
                            <span>Mở thư mục FlashCard</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {savedCards.map((card) => (
                          <span
                            key={card.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900"
                            title={card.example || card.meaning}
                          >
                            <strong className="text-amber-950">{card.word}</strong>
                            <span className="text-amber-700 font-normal">• {card.meaning}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Detailed Question Answers Breakdown */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">Chi tiết đáp án & Phân tích câu hỏi</h2>
        </div>

        {orderedQuestions.length === 0 ? (
          <p className="text-sm text-slate-400">Không có dữ liệu phân tích chi tiết cho bài thi này.</p>
        ) : (
          <div className="space-y-6">
            {orderedQuestions.map((q, idx) => {
              const isCorrect = q.correct;
              const hasAnswered = !!q.userAnswer?.trim();
              const isTFNG =
                q.questionType === 'TRUE_FALSE_NOT_GIVEN' ||
                (!q.options?.length &&
                  ['TRUE', 'FALSE', 'NOT GIVEN'].includes((q.correctAnswer || '').toUpperCase()));
              const isOpenEnded = q.questionType === 'OPEN_ENDED';

              return (
                <div
                  key={q.questionId}
                  className={`p-6 rounded-2xl border transition-all ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : isOpenEnded && hasAnswered
                      ? 'border-indigo-200 bg-indigo-50/15'
                      : 'border-rose-200 bg-rose-50/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                        Câu {idx + 1}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {q.questionType}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-md flex items-center gap-1 ${
                        isCorrect
                          ? 'bg-emerald-100 text-emerald-800'
                          : isOpenEnded && hasAnswered
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Đúng
                        </>
                      ) : isOpenEnded && hasAnswered ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Đã nộp (Đối chiếu đáp án mẫu)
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

                  {/* 1. MULTIPLE_CHOICE / MATCHING_HEADING with options */}
                  {q.options && q.options.length > 0 ? (
                    <div className="space-y-2 mb-2">
                      {q.options.map((opt, optIdx) => {
                        const letter = String.fromCharCode(65 + optIdx);
                        const isUserChoice =
                          q.userAnswer === opt.id || q.userAnswer === opt.optionContent;
                        const isTargetCorrect =
                          q.correctAnswer === opt.id || q.correctAnswer === opt.optionContent;

                        let optClass = 'bg-white border-slate-200 text-slate-700';
                        if (isTargetCorrect) {
                          optClass = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold';
                        } else if (isUserChoice && !isCorrect) {
                          optClass = 'bg-rose-50 border-rose-300 text-rose-900 line-through';
                        }

                        return (
                          <div
                            key={opt.id}
                            className={`p-3 rounded-xl border text-sm flex items-center justify-between gap-2 ${optClass}`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold shrink-0">
                                {letter}
                              </span>
                              <span>{opt.optionContent}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {isTargetCorrect && (
                                <span className="text-xs font-bold text-emerald-600">
                                  Đáp án chuẩn
                                </span>
                              )}
                              {isUserChoice && !isCorrect && (
                                <span className="text-xs font-bold text-rose-600">
                                  Lựa chọn của bạn
                                </span>
                              )}
                              {isUserChoice && isCorrect && (
                                <span className="text-xs font-bold text-emerald-700">
                                  • Bạn đã chọn đúng
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : isTFNG ? (
                    /* 2. TRUE_FALSE_NOT_GIVEN Answer Display */
                    <div className="space-y-2 mb-2">
                      {['TRUE', 'FALSE', 'NOT GIVEN'].map((choice) => {
                        const userNormalized = (q.userAnswer || '').trim().toUpperCase();
                        const correctNormalized = (q.correctAnswer || '').trim().toUpperCase();
                        const isUserChoice = userNormalized === choice;
                        const isTargetCorrect = correctNormalized === choice;

                        let cardClass = 'bg-white border-slate-200 text-slate-600';
                        if (isTargetCorrect) {
                          cardClass = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold';
                        } else if (isUserChoice && !isCorrect) {
                          cardClass = 'bg-rose-50 border-rose-300 text-rose-900 line-through';
                        }

                        return (
                          <div
                            key={choice}
                            className={`px-4 py-2.5 rounded-xl border text-sm flex items-center justify-between ${cardClass}`}
                          >
                            <span>{choice}</span>
                            <div className="flex items-center gap-2 text-xs font-bold">
                              {isTargetCorrect && (
                                <span className="text-emerald-600">Đáp án chuẩn</span>
                              )}
                              {isUserChoice && !isCorrect && (
                                <span className="text-rose-600">Lựa chọn của bạn</span>
                              )}
                              {isUserChoice && isCorrect && (
                                <span className="text-emerald-700">• Bạn đã chọn đúng</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* 3. FILL_IN_THE_BLANK & OPEN_ENDED (Writing / Speaking) */
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                      <div
                        className={`p-4 rounded-xl border text-sm ${
                          isCorrect
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : hasAnswered
                            ? 'bg-white border-slate-200'
                            : 'bg-rose-50/40 border-rose-200'
                        }`}
                      >
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                          Câu trả lời của bạn
                        </p>
                        {hasAnswered ? (
                          <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">
                            {q.userAnswer}
                          </p>
                        ) : (
                          <p className="text-rose-500 italic text-xs">Bạn chưa trả lời câu hỏi này.</p>
                        )}
                      </div>

                      <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60 text-sm">
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
                          {isOpenEnded ? 'Đáp án đúng / Gợi ý trả lời chuẩn' : 'Đáp án đúng'}
                        </p>
                        {q.correctAnswer ? (
                          <p className="text-emerald-950 font-medium whitespace-pre-wrap leading-relaxed">
                            {q.correctAnswer}
                          </p>
                        ) : (
                          <p className="text-slate-500 italic text-xs">
                            Câu hỏi mở này chưa có đáp án mẫu từ hệ thống.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
