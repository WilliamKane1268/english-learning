import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Search, Trash2, Edit2, Play, Volume2, Sparkles, AlertCircle, BookOpen } from 'lucide-react';
import { vocabularyApi } from '@/api/vocabularyApi';
import { useAuth } from '@/context/AuthContext';
import type { FolderDetailResponse, FlashCardResponse, FlashCardCreateRequest, FlashCardUpdateRequest } from '@/types/vocabulary';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';

export default function FolderDetailPage() {
  const { folderId } = useParams<{ folderId: string }>();
  const { accountId } = useAuth();

  const [folder, setFolder] = useState<FolderDetailResponse | null>(null);
  const [cards, setCards] = useState<FlashCardResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  // Add Card Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [savingCard, setSavingCard] = useState(false);

  // Edit Card Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);

  const loadFolder = useCallback(async () => {
    if (!folderId || !accountId) return;
    setLoading(true);
    setError(null);
    try {
      const [folderData, cardsData] = await Promise.all([
        vocabularyApi.getFolderById(accountId, folderId),
        vocabularyApi.getCards(accountId, folderId),
      ]);
      setFolder(folderData);
      setCards(cardsData);
    } catch {
      setError('Failed to load vocabulary deck.');
    } finally {
      setLoading(false);
    }
  }, [folderId, accountId]);

  useEffect(() => {
    loadFolder();
  }, [loadFolder]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!folderId || !accountId) return;
    try {
      if (!query.trim()) {
        const all = await vocabularyApi.getCards(accountId, folderId);
        setCards(all);
      } else {
        const results = await vocabularyApi.searchCards(accountId, folderId, query.trim());
        setCards(results);
      }
    } catch {
      // fallback
    }
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderId || !accountId || !word.trim() || !meaning.trim()) return;
    setSavingCard(true);
    try {
      const req: FlashCardCreateRequest = {
        word: word.trim(),
        meaning: meaning.trim(),
        example: example.trim() || undefined,
        audioUrl: audioUrl.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
      };
      await vocabularyApi.createCard(accountId, folderId, req);
      setWord('');
      setMeaning('');
      setExample('');
      setAudioUrl('');
      setImageUrl('');
      setAddModalOpen(false);
      await loadFolder();
    } catch (err: any) {
      alert(err?.message || 'Failed to add card');
    } finally {
      setSavingCard(false);
    }
  };

  const handleOpenEdit = (card: FlashCardResponse) => {
    setEditingCardId(card.id);
    setWord(card.word);
    setMeaning(card.meaning);
    setExample(card.example || '');
    setAudioUrl(card.audioUrl || '');
    setImageUrl(card.imageUrl || '');
    setEditModalOpen(true);
  };

  const handleUpdateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderId || !accountId || !editingCardId || !word.trim() || !meaning.trim()) return;
    setSavingCard(true);
    try {
      const req: FlashCardUpdateRequest = {
        word: word.trim(),
        meaning: meaning.trim(),
        example: example.trim() || undefined,
        audioUrl: audioUrl.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
      };
      await vocabularyApi.updateCard(accountId, folderId, editingCardId, req);
      setEditModalOpen(false);
      setEditingCardId(null);
      await loadFolder();
    } catch (err: any) {
      alert(err?.message || 'Failed to update card');
    } finally {
      setSavingCard(false);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!confirm('Are you sure you want to delete this flashcard?')) return;
    if (!folderId || !accountId) return;
    try {
      await vocabularyApi.deleteCard(accountId, folderId, cardId);
      await loadFolder();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete card');
    }
  };

  const playAudio = (url: string) => {
    const audio = new Audio(url);
    audio.play().catch(() => {});
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !folder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-rose-600 text-lg mb-4">{error ?? 'Folder not found.'}</p>
        <Link to="/vocabulary" className="text-indigo-600 font-medium hover:underline">
          ← Back to Vocabulary
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Breadcrumb */}
      <Link
        to="/vocabulary"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 mb-6 font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to All Decks
      </Link>

      {/* Folder Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 mb-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <BookOpen className="w-4 h-4" /> Deck Details
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{folder.folderName}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {cards.length} {cards.length === 1 ? 'flashcard' : 'flashcards'} stored in this deck
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {folderId && (
            <Link
              to={`/vocabulary/study?folderId=${folderId}`}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-indigo-600 text-white font-medium px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-xs"
            >
              <Play className="w-4 h-4 fill-white" /> Start Practice
            </Link>
          )}
          <Button onClick={() => setAddModalOpen(true)} variant="secondary">
            <Plus className="w-4 h-4" /> Add Word
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search words in this deck..."
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
        />
      </div>

      {/* Cards List */}
      {cards.length === 0 ? (
        <EmptyState
          title={searchQuery ? 'No matching cards found' : 'No flashcards in this deck yet'}
          description={searchQuery ? 'Try another keyword' : 'Add your first vocabulary word to start learning.'}
          action={
            !searchQuery && (
              <Button onClick={() => setAddModalOpen(true)}>
                <Plus className="w-4 h-4" /> Add Flashcard
              </Button>
            )
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map(card => (
            <div
              key={card.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow relative group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {card.word}
                  </h3>
                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                    {card.audioUrl && (
                      <button
                        onClick={() => playAudio(card.audioUrl!)}
                        className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                        title="Listen pronunciation"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleOpenEdit(card)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Edit card"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCard(card.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete card"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-slate-700 text-sm font-medium mb-3 leading-relaxed">
                  {card.meaning}
                </p>

                {card.example && (
                  <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 italic border border-slate-100 mb-3">
                    "{card.example}"
                  </div>
                )}
              </div>

              {/* SRS status badge */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span>Reviews: {card.reviewCount}</span>
                <span>Interval: {card.intervalDays}d</span>
                {card.nextReviewAt && (
                  <span className="text-indigo-600 font-medium">
                    Due {new Date(card.nextReviewAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Card Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Flashcard"
        size="md"
      >
        <form onSubmit={handleCreateCard} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Word / Expression *
            </label>
            <input
              type="text"
              value={word}
              onChange={e => setWord(e.target.value)}
              placeholder="e.g., Ubiquitous"
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Meaning / Definition *
            </label>
            <textarea
              value={meaning}
              onChange={e => setMeaning(e.target.value)}
              placeholder="e.g., Present, appearing, or found everywhere."
              rows={2}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Example Sentence (Optional)
            </label>
            <textarea
              value={example}
              onChange={e => setExample(e.target.value)}
              placeholder="e.g., Smartphones have become ubiquitous in daily life."
              rows={2}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Audio URL (Optional)
            </label>
            <input
              type="url"
              value={audioUrl}
              onChange={e => setAudioUrl(e.target.value)}
              placeholder="https://example.com/audio/pronunciation.mp3"
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAddModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={savingCard}>
              Add Flashcard
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Card Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Flashcard"
        size="md"
      >
        <form onSubmit={handleUpdateCard} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Word / Expression *
            </label>
            <input
              type="text"
              value={word}
              onChange={e => setWord(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Meaning / Definition *
            </label>
            <textarea
              value={meaning}
              onChange={e => setMeaning(e.target.value)}
              rows={2}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Example Sentence (Optional)
            </label>
            <textarea
              value={example}
              onChange={e => setExample(e.target.value)}
              rows={2}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Audio URL (Optional)
            </label>
            <input
              type="url"
              value={audioUrl}
              onChange={e => setAudioUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={savingCard}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
