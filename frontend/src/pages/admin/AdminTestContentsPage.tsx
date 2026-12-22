import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { testApi } from '@/api/testApi';
import type {
  TestSummaryResponse,
  TestContentResponse,
  TestContentCreateRequest,
  QuestionType,
} from '@/types/test';
import {
  Plus,
  Edit2,
  Trash2,
  HelpCircle,
  Volume2,
  FileCode,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function AdminTestContentsPage() {
  const [searchParams] = useSearchParams();
  const testId = searchParams.get('testId');
  const navigate = useNavigate();

  const [tests, setTests] = useState<TestSummaryResponse[]>([]);
  const [selectedTestId, setSelectedTestId] = useState<string>(testId || '');
  const [contents, setContents] = useState<TestContentResponse[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingContentId, setEditingContentId] = useState<string | null>(null);
  const [formData, setFormData] = useState<TestContentCreateRequest>({
    title: '',
    orderIndex: 1,
    questionType: 'MULTIPLE_CHOICE',
    mediaUrl: '',
    passageContent: '',
  });

  const [deleteTarget, setDeleteTarget] = useState<TestContentResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Load all tests for selector
  useEffect(() => {
    async function fetchTests() {
      try {
        const res = await testApi.getAllTests(0, 100);
        setTests(res.content || []);
        if (!selectedTestId && res.content?.length > 0) {
          setSelectedTestId(res.content[0].id);
        }
      } catch (err) {
        console.error('Failed to load tests list:', err);
      }
    }
    fetchTests();
  }, []);

  const loadContents = useCallback(async () => {
    if (!selectedTestId) return;

    try {
      setLoading(true);
      const data = await testApi.getContentsByTestId(selectedTestId);
      setContents(data || []);
    } catch (err) {
      console.error('Failed to load test contents:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedTestId]);

  useEffect(() => {
    loadContents();
  }, [loadContents]);

  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingContentId(null);
    setFormData({
      title: '',
      orderIndex: contents.length + 1,
      questionType: 'MULTIPLE_CHOICE',
      mediaUrl: '',
      passageContent: '',
    });
  };

  const handleOpenEdit = (c: TestContentResponse) => {
    setModalMode('edit');
    setEditingContentId(c.id);
    setFormData({
      title: c.title,
      orderIndex: c.orderIndex,
      questionType: c.questionType || 'MULTIPLE_CHOICE',
      mediaUrl: c.mediaUrl || '',
      passageContent: c.passageContent || '',
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTestId || !formData.title.trim()) return;

    try {
      setSubmitting(true);
      if (modalMode === 'create') {
        await testApi.addContentToTest(selectedTestId, {
          ...formData,
          title: formData.title.trim(),
          mediaUrl: formData.mediaUrl?.trim() || undefined,
          passageContent: formData.passageContent?.trim() || undefined,
        });
      } else if (modalMode === 'edit' && editingContentId) {
        await testApi.updateTestContent(editingContentId, {
          ...formData,
          title: formData.title.trim(),
          mediaUrl: formData.mediaUrl?.trim() || undefined,
          passageContent: formData.passageContent?.trim() || undefined,
        });
      }

      setModalMode(null);
      loadContents();
    } catch (err) {
      console.error('Failed to save content:', err);
      alert('Không thể lưu thông tin TestContent.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteContent = async () => {
    if (!deleteTarget) return;

    try {
      setSubmitting(true);
      await testApi.deleteTestContent(deleteTarget.id);
      setDeleteTarget(null);
      loadContents();
    } catch (err) {
      console.error('Failed to delete content:', err);
      alert('Không thể xóa TestContent.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Quản lý Test Contents</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Quản lý các phần bài đọc (Reading passages), Audio clips và dạng câu hỏi thuộc đề thi.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => navigate('/admin/tests/create')}
          >
            Tạo Đề All-in-One ✨
          </Button>
          <Button
            variant="primary"
            onClick={handleOpenCreate}
            disabled={!selectedTestId}
          >
            <Plus className="w-4 h-4 mr-2" /> Thêm TestContent
          </Button>
        </div>
      </div>

      {/* Test Selector */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Chọn Đề thi:
        </label>
        <select
          value={selectedTestId}
          onChange={(e) => setSelectedTestId(e.target.value)}
          className="w-full max-w-md px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold text-sm cursor-pointer"
        >
          {tests.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title} ({t.skillType} - {t.durationMinutes}p)
            </option>
          ))}
        </select>
      </div>

      {/* Contents List */}
      {loading ? (
        <div className="min-h-[35vh] flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Đang tải danh sách TestContents...</p>
        </div>
      ) : contents.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500 dark:text-slate-400">
          Chưa có nội dung TestContent nào cho đề thi này. Hãy thêm mới để tạo câu hỏi!
        </div>
      ) : (
        <div className="space-y-4">
          {contents.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30 flex items-center justify-center font-bold text-sm shrink-0">
                  #{item.orderIndex}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug">{item.title}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="text-purple-600 dark:text-purple-300 font-semibold">{item.questionType || 'MULTIPLE_CHOICE'}</span>
                    {item.mediaUrl && (
                      <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                        <Volume2 className="w-3.5 h-3.5" /> Có Audio URL
                      </span>
                    )}
                    {item.passageContent && (
                      <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <FileCode className="w-3.5 h-3.5" /> Có đoạn văn bài đọc
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-1 block">ID: {item.id}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => navigate(`/admin/questions?contentId=${item.id}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30 hover:bg-purple-600 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" /> Quản lý Câu hỏi
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(item)}
                  className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  title="Chỉnh sửa"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="p-2 rounded-xl text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  title="Xóa Content"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Thêm TestContent Mới' : 'Chỉnh Sửa TestContent'}
      >
        <form onSubmit={handleSubmitForm} className="space-y-4 text-slate-800">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Tiêu đề Content *
            </label>
            <input
              type="text"
              required
              placeholder="VD: Reading Passage 1: The History of Tea"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-purple-600 text-sm font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Thứ tự (Order Index)
              </label>
              <input
                type="number"
                min={1}
                value={formData.orderIndex}
                onChange={(e) => setFormData({ ...formData, orderIndex: parseInt(e.target.value) || 1 })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Dạng câu hỏi (Question Type)
              </label>
              <select
                value={formData.questionType}
                onChange={(e) => setFormData({ ...formData, questionType: e.target.value as QuestionType })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer"
              >
                <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                <option value="MATCHING_HEADING">Matching Heading</option>
                <option value="TRUE_FALSE_NOT_GIVEN">True / False / Not Given</option>
                <option value="FILL_IN_THE_BLANK">Fill in the Blank</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Media URL (Audio / Video link nếu có)
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={formData.mediaUrl || ''}
              onChange={(e) => setFormData({ ...formData, mediaUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Nội dung bài đọc (Passage Content)
            </label>
            <textarea
              rows={5}
              placeholder="Nhập toàn bộ đoạn văn bài đọc..."
              value={formData.passageContent || ''}
              onChange={(e) => setFormData({ ...formData, passageContent: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setModalMode(null)} disabled={submitting}>
              Hủy
            </Button>
            <Button variant="primary" type="submit" isLoading={submitting}>
              {modalMode === 'create' ? 'Tạo Content' : 'Lưu thay đổi'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteContent}
        isLoading={submitting}
        title="Xóa TestContent"
        message={`Bạn có chắc muốn xóa "${deleteTarget?.title}"? Tất cả câu hỏi bên trong sẽ bị xóa theo.`}
        confirmText="Xóa vĩnh viễn"
        type="danger"
      />
    </div>
  );
}
