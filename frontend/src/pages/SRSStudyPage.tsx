import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, RotateCw, Volume2, CheckCircle2, Sparkles, BookOpen, AlertCircle } from 'lucide-react';
import { vocabularyApi } from '@/api/vocabularyApi';
import { useAuth } from '@/context/AuthContext';
import type { FlashCardResponse, ReviewQuality } from '@/types/vocabulary';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const qualityButtons: { quality: ReviewQuality; label: string; desc: string; color: string }[] = [
  { quality: 'AGAIN', label: 'Again', desc: 'Repeat in 10m', color: 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100' },
  { quality: 'HARD', label: 'Hard', desc: '+1 day', color: 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100' },
  { quality: 'MEDIUM', label: 'Good', desc: '+2 days', color: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100' },
  { quality: 'GOOD', label: 'Great', desc: '+3 days', color: 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100' },
  { quality: 'EASY', label: 'Easy', desc: '+7 days', color: 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100' },
];

export default function SRSStudyPage() {
  const [searchParams] = useSearchParams();
  const folderId = searchParams.get('folderId') || undefined;
  const { accountId } = useAuth();

  const [cards, setCards] = useState<FlashCardResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  const loadCards = useCallback(async () => {
    if (!accountId) return;
    setLoading(true);
    try {
      let due = await vocabularyApi.getDueCards(accountId, folderId);
      // If no cards are strictly due, fetch regular cards so the user can still practice
      if (due.length === 0 && folderId) {
        due = await vocabularyApi.getCards(accountId, folderId);
      }
      setCards(due);
    } catch {
      setCards([]);
    } finally {
      setLoading(false);
    }
  }, [accountId, folderId]);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const handleReview = async (quality: ReviewQuality) => {
    const card = cards[currentIndex];
    if (!card || !accountId) return;

    try {
      await vocabularyApi.reviewCard(accountId, card.id, { quality });
    } catch {
      // Continue study session even if network lag
    }

    setReviewedCount(c => c + 1);
    setIsFlipped(false);

    if (currentIndex + 1 < cards.length) {
      setCurrentIndex(i => i + 1);
    } else {
      setCompleted(true);
    }
  };

  const playAudio = (e: React.MouseEvent, url: string) => {
    e.stopPropagation();
    const audio = new Audio(url);
    audio.play().catch(() => {});
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-slate-500 font-medium">Preparing study deck...</p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">All Caught Up!</h2>
        <p className="text-slate-600 mb-8 leading-relaxed">
          You don't have any flashcards due for review right now. Keep up the awesome work!
        </p>
        <Link
          to="/vocabulary"
          className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Decks
        </Link>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Study Session Complete!</h2>
        <p className="text-slate-600 mb-8 leading-relaxed">
          You reviewed <strong>{reviewedCount}</strong> flashcards in this session. Spaced repetition intervals have been recalculated.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/vocabulary"
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors shadow-xs"
          >
            Done
          </Link>
          <button
            onClick={() => {
              setCurrentIndex(0);
              setCompleted(false);
              setIsFlipped(false);
              loadCards();
            }}
            className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Review Again
          </button>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];
  const progressPercent = ((currentIndex + 1) / cards.length) * 100;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[85vh] flex flex-col justify-between">
      {/* Top Header & Progress */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <Link
            to={folderId ? `/vocabulary/folders/${folderId}` : '/vocabulary'}
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Exit Session
          </Link>
          <span className="text-xs font-bold text-slate-500">
            Card {currentIndex + 1} of {cards.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mb-8">
          <div
            className="bg-indigo-600 h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Flashcard Component */}
        <div
          onClick={() => setIsFlipped(!isFlipped)}
          className={`w-full min-h-[300px] sm:min-h-[360px] bg-white rounded-3xl border-2 p-8 sm:p-10 flex flex-col justify-between items-center text-center cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md ${
            isFlipped ? 'border-indigo-300 bg-indigo-50/10' : 'border-slate-200'
          }`}
        >
          <div className="w-full flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold uppercase tracking-wider">
              {isFlipped ? 'Definition & Context' : 'Word'}
            </span>
            <span className="flex items-center gap-1 text-indigo-500 font-medium">
              <RotateCw className="w-3.5 h-3.5" /> Tap to flip
            </span>
          </div>

          <div className="my-auto py-6">
            {!isFlipped ? (
              <div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
                  {currentCard.word}
                </h2>
                {currentCard.audioUrl && (
                  <button
                    onClick={(e) => playAudio(e, currentCard.audioUrl!)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Volume2 className="w-4 h-4" /> Pronounce
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4 max-w-lg">
                <div className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                  {currentCard.meaning}
                </div>
                {currentCard.example && (
                  <div className="text-sm text-slate-600 italic bg-slate-50 p-4 rounded-2xl border border-slate-100 leading-relaxed">
                    "{currentCard.example}"
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="text-xs text-slate-400">
            {isFlipped
              ? 'Select your recall difficulty below'
              : 'Try recalling the meaning before flipping'}
          </div>
        </div>
      </div>

      {/* SRS Feedback Buttons (visible when flipped) */}
      <div className="mt-8 pt-4">
        {isFlipped ? (
          <div>
            <div className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              How well did you remember this?
            </div>
            <div className="grid grid-cols-5 gap-2">
              {qualityButtons.map(({ quality, label, desc, color }) => (
                <button
                  key={quality}
                  onClick={() => handleReview(quality)}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer shadow-xs ${color}`}
                >
                  <span className="font-bold text-sm">{label}</span>
                  <span className="text-[10px] opacity-80 mt-0.5">{desc}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsFlipped(true)}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl transition-colors cursor-pointer shadow-xs text-center"
          >
            Show Answer
          </button>
        )}
      </div>
    </div>
  );
}
