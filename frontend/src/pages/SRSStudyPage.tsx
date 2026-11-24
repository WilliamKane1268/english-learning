import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { vocabularyApi } from '@/api/vocabularyApi';
import { useAuth } from '@/context/AuthContext';
import type { FlashCardResponse, ReviewQuality } from '@/types/vocabulary';
import {
  ArrowLeft,
  Volume2,
  Sparkles,
  RotateCw,
  PartyPopper,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';

const REVIEW_QUALITIES: { label: string; quality: ReviewQuality; color: string; desc: string }[] = [
  { label: 'Chưa nhớ', quality: 'AGAIN', color: 'bg-rose-500 hover:bg-rose-600 text-white', desc: '1 ngày' },
  { label: 'Khó nhớ', quality: 'HARD', color: 'bg-amber-500 hover:bg-amber-600 text-white', desc: '2 ngày' },
  { label: 'Bình thường', quality: 'MEDIUM', color: 'bg-blue-500 hover:bg-blue-600 text-white', desc: '3 ngày' },
  { label: 'Tốt', quality: 'GOOD', color: 'bg-emerald-500 hover:bg-emerald-600 text-white', desc: '5 ngày' },
  { label: 'Rất dễ', quality: 'EASY', color: 'bg-indigo-600 hover:bg-indigo-700 text-white', desc: '7 ngày' },
];

export default function SRSStudyPage() {
  const [searchParams] = useSearchParams();
  const folderId = searchParams.get('folderId') || undefined;
  const { accountId } = useAuth();
  const navigate = useNavigate();

  const [cards, setCards] = useState<FlashCardResponse[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const loadDueCards = useCallback(async () => {
    if (!accountId) return;

    try {
      setLoading(true);
      const data = await vocabularyApi.getDueCards(accountId, folderId);
      setCards(data || []);
      setCurrentIndex(0);
      setIsFlipped(false);
      setCompleted(false);
    } catch (err) {
      console.error('Failed to load due flashcards:', err);
    } finally {
      setLoading(false);
    }
  }, [accountId, folderId]);

  useEffect(() => {
    loadDueCards();
  }, [loadDueCards]);

  const currentCard = cards[currentIndex];

  const handleReviewQuality = async (quality: ReviewQuality) => {
    if (!currentCard || !accountId) return;

    try {
      setSubmitting(true);
      await vocabularyApi.reviewCard(accountId, currentCard.id, { quality });

      // Move to next card
      if (currentIndex + 1 < cards.length) {
        setIsFlipped(false);
        setCurrentIndex((prev) => prev + 1);
      } else {
        setCompleted(true);
      }
    } catch (err) {
      console.error('Failed to submit review quality:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const playAudio = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-500">Đang chuẩn bị phiên học Spaced Repetition...</p>
      </div>
    );
  }

  if (cards.length === 0 || completed) {
    return (
      <div className="max-w-md mx-auto py-16 text-center animate-in zoom-in-95 duration-200">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/10">
          <PartyPopper className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Tuyệt vời! Bạn đã hoàn thành</h2>
        <p className="text-sm text-slate-500 mb-8 leading-relaxed">
          Hiện tại không còn thẻ từ vựng nào đến hạn ôn tập trong danh sách này. Hãy quay lại sau khi tới chu kỳ tiếp theo nhé!
        </p>
        <div className="flex justify-center gap-3">
          <Button variant="primary" onClick={() => navigate('/vocabulary')}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Về trang Từ vựng
          </Button>
          <Button variant="outline" onClick={() => navigate('/')}>
            Về Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const progressPercent = Math.round(((currentIndex + 1) / cards.length) * 100);

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Top Header & Progress */}
      <div>
        <button
          onClick={() => navigate('/vocabulary')}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Thoát phiên học
        </button>

        <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
          <span>Tiến độ ôn tập SRS</span>
          <span>
            {currentIndex + 1} / {cards.length} thẻ ({progressPercent}%)
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Interactive 3D Flip Card */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="w-full min-h-[360px] bg-white rounded-3xl border-2 border-slate-200/80 shadow-xl p-8 sm:p-12 flex flex-col justify-between items-center text-center cursor-pointer transition-all duration-200 hover:border-indigo-400 group relative select-none"
      >
        <div className="w-full flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Đã ôn: {currentCard.reviewCount || 0} lần
          </span>
          <span className="flex items-center gap-1 font-bold text-indigo-600 group-hover:underline">
            <RotateCw className="w-3.5 h-3.5" /> {isFlipped ? 'Hiện mặt trước' : 'Bấm để lật xem nghĩa'}
          </span>
        </div>

        {/* Center Card Content */}
        <div className="my-auto py-8">
          {!isFlipped ? (
            /* Front Side: English Word */
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Từ vựng (Word)</span>
              <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                {currentCard.word}
              </h2>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playAudio(currentCard.word);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs hover:bg-indigo-100 transition-colors"
              >
                <Volume2 className="w-4 h-4" /> Nghe phát âm
              </button>
            </div>
          ) : (
            /* Back Side: Vietnamese Meaning & Example */
            <div className="space-y-4 animate-in fade-in duration-200">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Nghĩa tiếng Việt</span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                {currentCard.meaning}
              </h3>

              {currentCard.example && (
                <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm text-slate-600 italic max-w-md mx-auto">
                  "{currentCard.example}"
                </div>
              )}
            </div>
          )}
        </div>

        <div className="text-[11px] text-slate-400">
          Chạm vào thẻ bất kỳ lúc nào để lật qua lại giữa từ và nghĩa
        </div>
      </div>

      {/* SRS Rating Control Bar (Shown when card is flipped) */}
      <div className="space-y-3">
        <p className="text-center text-xs font-bold text-slate-500 uppercase tracking-wider">
          Đánh giá mức độ ghi nhớ để lên lịch ôn tiếp theo
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {REVIEW_QUALITIES.map(({ label, quality, color, desc }) => (
            <button
              key={quality}
              type="button"
              disabled={submitting}
              onClick={() => handleReviewQuality(quality)}
              className={`p-3 rounded-2xl font-bold text-xs flex flex-col items-center justify-center gap-1 transition-all transform hover:-translate-y-0.5 active:translate-y-0 shadow-xs cursor-pointer ${color}`}
            >
              <span>{label}</span>
              <span className="text-[10px] opacity-80 font-normal">+{desc}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
