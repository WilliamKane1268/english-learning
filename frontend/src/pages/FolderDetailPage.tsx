import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { vocabularyApi } from '@/api/vocabularyApi';
import { useAuth } from '@/context/AuthContext';
import type {
  FolderDetailResponse,
  FolderResponse,
  FlashCardResponse,
  FlashCardCreateRequest,
} from '@/types/vocabulary';
import {
  ArrowLeft,
  Plus,
  Search,
  BrainCircuit,
  Volume2,
  Trash2,
  Edit2,
  Calendar,
  Sparkles,
  FolderInput,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import Modal from '@/components/common/Modal';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function FolderDetailPage() {
  const { folderId } = useParams<{ folderId: string }>();
  const { accountId } = useAuth();
  const navigate = useNavigate();

  const [folderDetail, setFolderDetail] = useState<FolderDetailResponse | null>(null);
  const [cards, setCards] = useState<FlashCardResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchWord, setSearchWord] = useState('');

  // Create card modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [cardForm, setCardForm] = useState<FlashCardCreateRequest>({
    word: '',
    meaning: '',
    example: '',
    audioUrl: '',
    imageUrl: '',
  });

  // Edit / Move / Delete card modals
  const [editCard, setEditCard] = useState<FlashCardResponse | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FlashCardResponse | null>(null);
  const [moveCardTarget, setMoveCardTarget] = useState<FlashCardResponse | null>(null);
  const [allFolders, setAllFolders] = useState<FolderResponse[]>([]);
  const [targetFolderId, setTargetFolderId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadFolderDetail = useCallback(async () => {
    if (!folderId || !accountId) return;

    try {
      setLoading(true);
      setError(null);
      const [detail, cardList, folderList] = await Promise.all([
        vocabularyApi.getFolderById(accountId, folderId),
        vocabularyApi.getCards(accountId, folderId),
        vocabularyApi.getFolders(accountId).catch(() => []),
      ]);
      setFolderDetail(detail);
      setCards(cardList || []);
      setAllFolders(folderList || []);
    } catch (err: unknown) {
      console.error('Failed to load folder detail:', err);
      const apiErr = err as { message?: string };
      setError(apiErr?.message || 'Không thể tải chi tiết folder từ vựng.');
    } finally {
      setLoading(false);
    }
  }, [folderId, accountId]);

  useEffect(() => {
    loadFolderDetail();
  }, [loadFolderDetail]);

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderId || !accountId || !cardForm.word.trim() || !cardForm.meaning.trim()) return;

    try {
      setIsSubmitting(true);
      await vocabularyApi.createCard(accountId, folderId, {
        word: cardForm.word.trim(),
        meaning: cardForm.meaning.trim(),
        example: cardForm.example?.trim() || undefined,
        audioUrl: cardForm.audioUrl?.trim() || undefined,
        imageUrl: cardForm.imageUrl?.trim() || undefined,
      });

      setCardForm({ word: '', meaning: '', example: '', audioUrl: '', imageUrl: '' });
      setCreateModalOpen(false);
      loadFolderDetail();
    } catch (err: unknown) {
      console.error('Failed to create flashcard:', err);
      const apiErr = err as { message?: string };
      alert(apiErr?.message || 'Không thể thêm thẻ từ vựng mới.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderId || !accountId || !editCard) return;

    try {
      setIsSubmitting(true);
      await vocabularyApi.updateCard(accountId, folderId, editCard.id, {
        word: editCard.word.trim(),
        meaning: editCard.meaning.trim(),
        example: editCard.example?.trim() || undefined,
        audioUrl: editCard.audioUrl?.trim() || undefined,
        imageUrl: editCard.imageUrl?.trim() || undefined,
      });

      setEditCard(null);
      loadFolderDetail();
    } catch (err: unknown) {
      console.error('Failed to update flashcard:', err);
      const apiErr = err as { message?: string };
      alert(apiErr?.message || 'Không thể cập nhật thẻ từ vựng.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCard = async () => {
    if (!folderId || !accountId || !deleteTarget) return;

    try {
      setIsSubmitting(true);
      await vocabularyApi.deleteCard(accountId, folderId, deleteTarget.id);
      setDeleteTarget(null);
      loadFolderDetail();
    } catch (err: unknown) {
      console.error('Failed to delete flashcard:', err);
      const apiErr = err as { message?: string };
      alert(apiErr?.message || 'Không thể xóa thẻ từ vựng.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const otherFolders = allFolders.filter((f) => f.id !== folderId);

  const handleOpenMoveModal = (card: FlashCardResponse) => {
    setMoveCardTarget(card);
    setTargetFolderId(otherFolders[0]?.id || '');
  };

  const handleMoveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderId || !accountId || !moveCardTarget || !targetFolderId) return;

    try {
      setIsSubmitting(true);
      await vocabularyApi.moveCard(accountId, folderId, moveCardTarget.id, targetFolderId);
      setMoveCardTarget(null);
      loadFolderDetail();
    } catch (err: unknown) {
      console.error('Failed to move flashcard:', err);
      const apiErr = err as { response?: { status?: number; data?: { message?: string } }; message?: string };
      if (apiErr?.response?.status === 404 || apiErr?.response?.status === 405) {
        alert(
          'Chức năng Backend moveFlashCard đã có trong FlashCardServiceImpl nhưng chưa được mở endpoint trong FlashCardController.java. Vui lòng cho phép cập nhật Backend để kích hoạt.'
        );
      } else {
        alert(apiErr?.response?.data?.message || apiErr?.message || 'Không thể chuyển thẻ sang folder khác.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Text-to-speech speaker
  const playAudio = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const filteredCards = cards.filter((c) =>
    c.word.toLowerCase().includes(searchWord.toLowerCase().trim()) ||
    c.meaning.toLowerCase().includes(searchWord.toLowerCase().trim())
  );

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-500">Đang tải danh sách thẻ từ vựng...</p>
      </div>
    );
  }

  if (error || !folderDetail) {
    return (
      <div className="max-w-md mx-auto py-12 text-center">
        <h2 className="text-xl font-bold text-slate-900 mb-2">Không tìm thấy folder</h2>
        <p className="text-sm text-slate-500 mb-6">{error || 'Folder này không tồn tại hoặc đã bị xóa.'}</p>
        <Button variant="primary" onClick={() => navigate('/vocabulary')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại danh mục Folder
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Back button & Header */}
      <div>
        <button
          onClick={() => navigate('/vocabulary')}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại danh mục Folder
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {folderDetail.folderName}
              </h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {cards.length} thẻ
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Quản lý và ôn tập các từ vựng thuộc chủ đề này.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {cards.length > 0 && (
              <Button
                variant="outline"
                onClick={() => navigate(`/vocabulary/study?folderId=${folderId}`)}
                className="border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50"
              >
                <BrainCircuit className="w-4 h-4 mr-2 text-indigo-600" />
                Ôn tập Folder này
              </Button>
            )}
            <Button variant="primary" onClick={() => setCreateModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" /> Thêm FlashCard
            </Button>
          </div>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm từ vựng hoặc nghĩa tiếng Việt..."
            value={searchWord}
            onChange={(e) => setSearchWord(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm"
          />
        </div>
      </div>

      {/* Cards List Grid */}
      {filteredCards.length === 0 ? (
        <EmptyState
          title={searchWord ? 'Không tìm thấy từ vựng nào' : 'Chưa có thẻ từ vựng nào trong folder'}
          description={
            searchWord
              ? 'Hãy thử tìm kiếm với từ khóa khác.'
              : 'Bắt đầu thêm các từ vựng tiếng Anh kèm nghĩa và câu ví dụ để ghi nhớ hiệu quả.'
          }
          actionText="Thêm từ vựng đầu tiên"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCards.map((card) => (
            <div
              key={card.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">{card.word}</h3>
                    <button
                      type="button"
                      onClick={() => playAudio(card.word)}
                      className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                      title="Phát âm"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => handleOpenMoveModal(card)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                      title="Chuyển sang folder khác"
                    >
                      <FolderInput className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditCard(card)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Chỉnh sửa từ"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(card)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Xóa thẻ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-base font-semibold text-indigo-700 mb-3">{card.meaning}</p>

                {card.example && (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-600 italic">
                    "{card.example}"
                  </div>
                )}
              </div>

              {/* SRS Memory stats footer */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Ôn {card.reviewCount || 0} lần
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Khoảng cách: {card.intervalDays || 0} ngày
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add FlashCard Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Thêm Thẻ Từ Vựng Mới"
      >
        <form onSubmit={handleCreateCard} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Từ tiếng Anh (Word) *
            </label>
            <input
              type="text"
              required
              placeholder="VD: Serendipity"
              value={cardForm.word}
              onChange={(e) => setCardForm({ ...cardForm, word: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Nghĩa tiếng Việt *
            </label>
            <textarea
              required
              rows={2}
              placeholder="VD: Sự tình cờ may mắn tìm thấy điều quý giá"
              value={cardForm.meaning}
              onChange={(e) => setCardForm({ ...cardForm, meaning: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Câu ví dụ (Example)
            </label>
            <textarea
              rows={2}
              placeholder="VD: Finding this book was pure serendipity."
              value={cardForm.example}
              onChange={(e) => setCardForm({ ...cardForm, example: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm font-medium"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setCreateModalOpen(false)} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Lưu từ vựng
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit FlashCard Modal */}
      <Modal
        isOpen={!!editCard}
        onClose={() => setEditCard(null)}
        title="Chỉnh sửa Thẻ Từ Vựng"
      >
        {editCard && (
          <form onSubmit={handleUpdateCard} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Từ tiếng Anh (Word) *
              </label>
              <input
                type="text"
                required
                value={editCard.word}
                onChange={(e) => setEditCard({ ...editCard, word: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Nghĩa tiếng Việt *
              </label>
              <textarea
                required
                rows={2}
                value={editCard.meaning}
                onChange={(e) => setEditCard({ ...editCard, meaning: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Câu ví dụ (Example)
              </label>
              <textarea
                rows={2}
                value={editCard.example || ''}
                onChange={(e) => setEditCard({ ...editCard, example: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm font-medium"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="outline" onClick={() => setEditCard(null)} disabled={isSubmitting}>
                Hủy
              </Button>
              <Button variant="primary" type="submit" isLoading={isSubmitting}>
                Cập nhật
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Move FlashCard Modal */}
      <Modal
        isOpen={!!moveCardTarget}
        onClose={() => setMoveCardTarget(null)}
        title="Chuyển FlashCard sang Folder khác"
      >
        {moveCardTarget && (
          <form onSubmit={handleMoveCard} className="space-y-4">
            <p className="text-sm text-slate-600">
              Chọn thư mục đích để di chuyển từ vựng{' '}
              <strong className="text-slate-900">"{moveCardTarget.word}"</strong>:
            </p>

            {otherFolders.length === 0 ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
                Bạn chưa có thư mục nào khác. Hãy tạo thêm một thư mục ở trang Quản lý Từ vựng trước khi di chuyển.
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Thư mục đích *
                </label>
                <select
                  required
                  value={targetFolderId}
                  onChange={(e) => setTargetFolderId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer"
                >
                  {otherFolders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.folderName} ({f.totalFlashCards} thẻ)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="outline" type="button" onClick={() => setMoveCardTarget(null)} disabled={isSubmitting}>
                Hủy
              </Button>
              <Button
                variant="primary"
                type="submit"
                isLoading={isSubmitting}
                disabled={otherFolders.length === 0 || !targetFolderId}
              >
                <FolderInput className="w-4 h-4 mr-1.5" /> Chuyển thẻ ngay
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteCard}
        isLoading={isSubmitting}
        title="Xóa Thẻ Từ Vựng"
        message={`Bạn có chắc chắn muốn xóa từ "${deleteTarget?.word}" khỏi folder này không?`}
        confirmText="Xóa vĩnh viễn"
        type="danger"
      />
    </div>
  );
}
