import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { vocabularyApi } from '@/api/vocabularyApi';
import { useAuth } from '@/context/AuthContext';
import type { FolderResponse, VocabularyStatisticsResponse } from '@/types/vocabulary';
import {
  FolderOpen,
  Plus,
  Search,
  BrainCircuit,
  Trash2,
  Edit2,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import Modal from '@/components/common/Modal';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function VocabularyPage() {
  const { accountId } = useAuth();
  const navigate = useNavigate();

  const [folders, setFolders] = useState<FolderResponse[]>([]);
  const [stats, setStats] = useState<VocabularyStatisticsResponse | null>(null);
  const [dueCount, setDueCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');

  // Modals state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit folder modal
  const [editFolder, setEditFolder] = useState<FolderResponse | null>(null);
  const [editFolderName, setEditFolderName] = useState('');

  // Delete confirm modal
  const [deleteFolderTarget, setDeleteFolderTarget] = useState<FolderResponse | null>(null);

  const loadVocabularyData = useCallback(async () => {
    if (!accountId) return;

    try {
      setLoading(true);
      const [foldersData, statsData, dueData] = await Promise.all([
        vocabularyApi.getFolders(accountId),
        vocabularyApi.getStatistics(accountId),
        vocabularyApi.getDueCount(accountId),
      ]);

      setFolders(foldersData || []);
      setStats(statsData || null);
      setDueCount(dueData?.dueCount || 0);
    } catch (err) {
      console.error('Failed to load vocabulary folders:', err);
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    loadVocabularyData();
  }, [loadVocabularyData]);

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim() || !accountId) return;

    try {
      setIsSubmitting(true);
      await vocabularyApi.createFolder(accountId, { folderName: newFolderName.trim() });
      setNewFolderName('');
      setCreateModalOpen(false);
      loadVocabularyData();
    } catch (err: unknown) {
      console.error('Failed to create folder:', err);
      const apiErr = err as { message?: string };
      alert(apiErr?.message || 'Không thể tạo folder từ vựng.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFolder || !editFolderName.trim() || !accountId) return;

    try {
      setIsSubmitting(true);
      await vocabularyApi.updateFolder(accountId, editFolder.id, { folderName: editFolderName.trim() });
      setEditFolder(null);
      loadVocabularyData();
    } catch (err: unknown) {
      console.error('Failed to update folder:', err);
      const apiErr = err as { message?: string };
      alert(apiErr?.message || 'Không thể cập nhật tên folder.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteFolder = async () => {
    if (!deleteFolderTarget || !accountId) return;

    try {
      setIsSubmitting(true);
      await vocabularyApi.deleteFolder(accountId, deleteFolderTarget.id);
      setDeleteFolderTarget(null);
      loadVocabularyData();
    } catch (err: unknown) {
      console.error('Failed to delete folder:', err);
      const apiErr = err as { message?: string };
      alert(apiErr?.message || 'Không thể xóa folder từ vựng.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredFolders = folders.filter((f) =>
    f.folderName.toLowerCase().includes(searchKeyword.toLowerCase().trim())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner and Quick SRS Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Từ vựng & Flashcards</h1>
          <p className="mt-1 text-sm text-slate-500">
            Ghi nhớ từ vựng lâu dài thông qua thuật toán lặp lại ngắt quãng Spaced Repetition (SRS).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => navigate('/vocabulary/study')}
            className="border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50"
          >
            <BrainCircuit className="w-4 h-4 mr-2 text-indigo-600" />
            Học SRS ({dueCount} từ)
          </Button>
          <Button variant="primary" onClick={() => setCreateModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Tạo Folder mới
          </Button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <FolderOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tổng số Folder</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats?.totalFolders || folders.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tổng số thẻ từ vựng</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{stats?.totalFlashCards || 0}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Từ cần ôn hôm nay</span>
            <p className="text-2xl font-black text-amber-600 mt-0.5">{dueCount}</p>
          </div>
        </div>
      </div>

      {/* Search Input Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm folder từ vựng..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm"
          />
        </div>
      </div>

      {/* Folders List Content */}
      {loading ? (
        <div className="min-h-[35vh] flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-500">Đang tải danh sách từ vựng...</p>
        </div>
      ) : filteredFolders.length === 0 ? (
        <EmptyState
          title={searchKeyword ? 'Không tìm thấy folder phù hợp' : 'Chưa có folder từ vựng nào'}
          description={
            searchKeyword
              ? 'Hãy thử tìm kiếm với từ khóa khác.'
              : 'Tạo các folder chủ đề như TOEIC, IELTS, Du học... để bắt đầu tích lũy từ vựng ngay.'
          }
          actionText="Tạo Folder đầu tiên"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFolders.map((f) => (
            <div
              key={f.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-lg hover:border-indigo-300 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <FolderOpen className="w-6 h-6" />
                  </div>

                  {/* Actions dropdown or buttons */}
                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => {
                        setEditFolder(f);
                        setEditFolderName(f.folderName);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Đổi tên folder"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteFolderTarget(f)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Xóa folder"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3
                  onClick={() => navigate(`/vocabulary/folders/${f.id}`)}
                  className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors cursor-pointer truncate"
                >
                  {f.folderName}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Đã lưu {f.totalFlashCards || 0} thẻ FlashCard
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => navigate(`/vocabulary/study?folderId=${f.id}`)}
                  className="text-xs font-bold text-amber-700 hover:text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 cursor-pointer"
                >
                  Ôn tập folder này
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/vocabulary/folders/${f.id}`)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  <span>Mở folder</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Folder Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Tạo Folder Từ Vựng Mới"
      >
        <form onSubmit={handleCreateFolder} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Tên Folder
            </label>
            <input
              type="text"
              required
              placeholder="VD: Từ vựng IELTS Writing Task 1..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm font-medium"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setCreateModalOpen(false)} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Tạo mới
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Folder Modal */}
      <Modal
        isOpen={!!editFolder}
        onClose={() => setEditFolder(null)}
        title="Đổi tên Folder Từ Vựng"
      >
        <form onSubmit={handleUpdateFolder} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Tên Folder
            </label>
            <input
              type="text"
              required
              value={editFolderName}
              onChange={(e) => setEditFolderName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm font-medium"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setEditFolder(null)} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Lưu thay đổi
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Folder Modal */}
      <ConfirmationModal
        isOpen={!!deleteFolderTarget}
        onClose={() => setDeleteFolderTarget(null)}
        onConfirm={handleDeleteFolder}
        isLoading={isSubmitting}
        title="Xóa Folder từ vựng"
        message={`Bạn có chắc chắn muốn xóa folder "${deleteFolderTarget?.folderName}"? Toàn bộ thẻ từ vựng bên trong sẽ bị xóa.`}
        confirmText="Xóa vĩnh viễn"
        type="danger"
      />
    </div>
  );
}
