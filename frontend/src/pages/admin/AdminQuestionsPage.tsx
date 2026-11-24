import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { testApi } from '@/api/testApi';
import type {
  TestSummaryResponse,
  TestContentResponse,
  QuestionResponseWithAnswer,
  QuestionCreateRequest,
} from '@/types/test';
import {
  Plus,
  Edit2,
  Trash2,
  ListOrdered,
  CheckCircle2,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function AdminQuestionsPage() {
  const [searchParams] = useSearchParams();
  const contentIdParam = searchParams.get('contentId');
  const navigate = useNavigate();

  const [tests, setTests] = useState<TestSummaryResponse[]>([]);
  const [selectedTestId, setSelectedTestId] = useState<string>('');
  const [contents, setContents] = useState<TestContentResponse[]>([]);
  const [selectedContentId, setSelectedContentId] = useState<string>(contentIdParam || '');

  const [questions, setQuestions] = useState<QuestionResponseWithAnswer[]>([]);
  const [loading, setLoading] = useState(false);

  // Create / Edit modal
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [formData, setFormData] = useState<QuestionCreateRequest>({
    questionContent: '',
    correctAnswer: '',
    orderIndex: 1,
  });

  const [deleteTarget, setDeleteTarget] = useState<QuestionResponseWithAnswer | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Load all tests first
  useEffect(() => {
    async function initTests() {
      try {
        const res = await testApi.getAllTests(0, 100);
        setTests(res.content || []);
        if (res.content?.length > 0) {
          setSelectedTestId(res.content[0].id);
        }
      } catch (err) {
        console.error('Failed to load tests list:', err);
      }
    }
    initTests();
  }, []);

  // When selectedTestId changes, load contents
  useEffect(() => {
    if (!selectedTestId) return;

    async function fetchContents() {
      try {
        const data = await testApi.getContentsByTestId(selectedTestId);
        setContents(data || []);
        if (!selectedContentId && data?.length > 0) {
          setSelectedContentId(data[0].id);
        }
      } catch (err) {
        console.error('Failed to load contents for test:', err);
      }
    }
    fetchContents();
  }, [selectedTestId]);

  // Load questions for selectedContentId
  const loadQuestions = useCallback(async () => {
    if (!selectedContentId) return;

    try {
      setLoading(true);
      // Fetch questions list without answer, then enrich or fetch details
      const list = await testApi.getQuestionsByContentId(selectedContentId);
      // Fetch full question with answers in parallel for admin view
      const fullList = await Promise.all(
        list.map((q) =>
          testApi.getQuestionById(q.id).catch(() => ({
            id: q.id,
            questionContent: q.questionContent,
            correctAnswer: 'Chưa đặt',
            orderIndex: q.orderIndex,
          }))
        )
      );
      setQuestions(fullList);
    } catch (err) {
      console.error('Failed to load questions:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedContentId]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingQuestionId(null);
    setFormData({
      questionContent: '',
      correctAnswer: '',
      orderIndex: questions.length + 1,
    });
  };

  const handleOpenEdit = (q: QuestionResponseWithAnswer) => {
    setModalMode('edit');
    setEditingQuestionId(q.id);
    setFormData({
      questionContent: q.questionContent,
      correctAnswer: q.correctAnswer || '',
      orderIndex: q.orderIndex,
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContentId || !formData.questionContent.trim()) return;

    try {
      setSubmitting(true);
      if (modalMode === 'create') {
        await testApi.createQuestion(selectedContentId, {
          ...formData,
          questionContent: formData.questionContent.trim(),
          correctAnswer: formData.correctAnswer.trim(),
        });
      } else if (modalMode === 'edit' && editingQuestionId) {
        await testApi.updateQuestion(editingQuestionId, {
          ...formData,
          questionContent: formData.questionContent.trim(),
          correctAnswer: formData.correctAnswer.trim(),
        });
      }

      setModalMode(null);
      loadQuestions();
    } catch (err) {
      console.error('Failed to save question:', err);
      alert('Không thể lưu câu hỏi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!deleteTarget) return;

    try {
      setSubmitting(true);
      await testApi.deleteQuestion(deleteTarget.id);
      setDeleteTarget(null);
      loadQuestions();
    } catch (err) {
      console.error('Failed to delete question:', err);
      alert('Không thể xóa câu hỏi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Quản lý Câu hỏi (Questions)</h1>
          <p className="mt-1 text-sm text-slate-400">
            Tạo nội dung câu hỏi, thiết lập đáp án đúng (ID của phương án đúng hoặc text đáp án) và thứ tự hiển thị.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={handleOpenCreate}
          disabled={!selectedContentId}
        >
          <Plus className="w-4 h-4 mr-2" /> Thêm Câu hỏi
        </Button>
      </div>

      {/* Selectors Bar */}
      <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-lg grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            1. Chọn Đề thi:
          </label>
          <select
            value={selectedTestId}
            onChange={(e) => {
              setSelectedTestId(e.target.value);
              setSelectedContentId('');
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white font-semibold text-sm cursor-pointer"
          >
            {tests.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            2. Chọn TestContent (Phần bài thi):
          </label>
          <select
            value={selectedContentId}
            onChange={(e) => setSelectedContentId(e.target.value)}
            disabled={contents.length === 0}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
          >
            {contents.length === 0 ? (
              <option value="">(Chưa có TestContent nào)</option>
            ) : (
              contents.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.orderIndex} - {c.title}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Questions List */}
      {loading ? (
        <div className="min-h-[35vh] flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-400">Đang tải danh sách câu hỏi...</p>
        </div>
      ) : questions.length === 0 ? (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-12 text-center text-slate-400">
          Chưa có câu hỏi nào thuộc phần thi này. Hãy thêm câu hỏi và tạo các phương án lựa chọn!
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <div
              key={q.id}
              className="bg-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
            >
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-300 border border-purple-500/30 flex items-center justify-center font-bold text-sm shrink-0">
                  Câu {q.orderIndex}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-white text-base leading-snug">{q.questionContent}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    <span className="flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Đáp án đúng: {q.correctAnswer || '(Chưa gán)'}
                    </span>
                    <span className="text-slate-500 font-mono text-[11px]">ID: {q.id}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => navigate(`/admin/options?questionId=${q.id}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <ListOrdered className="w-4 h-4" /> Quản lý Options
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(q)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                  title="Chỉnh sửa"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(q)}
                  className="p-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 cursor-pointer"
                  title="Xóa câu hỏi"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Question Modal */}
      <Modal
        isOpen={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Tạo Câu Hỏi Mới' : 'Chỉnh Sửa Câu Hỏi'}
      >
        <form onSubmit={handleSubmitForm} className="space-y-4 text-slate-800">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Nội dung câu hỏi *
            </label>
            <textarea
              rows={3}
              required
              placeholder="VD: What was the primary purpose of the passage?"
              value={formData.questionContent}
              onChange={(e) => setFormData({ ...formData, questionContent: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-purple-600 text-sm font-semibold"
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
                Đáp án đúng (ID Option hoặc Text) *
              </label>
              <input
                type="text"
                required
                placeholder="ID Option hoặc đáp án..."
                value={formData.correctAnswer}
                onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>
          </div>

          <p className="text-xs text-slate-400">
            * Lưu ý: Backend Question lưu correctAnswer dưới dạng chuỗi ID của option hoặc chuỗi văn bản đáp án đúng.
          </p>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setModalMode(null)} disabled={submitting}>
              Hủy
            </Button>
            <Button variant="primary" type="submit" isLoading={submitting}>
              {modalMode === 'create' ? 'Tạo câu hỏi' : 'Lưu thay đổi'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Question Modal */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteQuestion}
        isLoading={submitting}
        title="Xóa câu hỏi"
        message={`Bạn có chắc muốn xóa câu hỏi này? Toàn bộ các lựa chọn options thuộc câu hỏi sẽ bị xóa vĩnh viễn.`}
        confirmText="Xóa vĩnh viễn"
        type="danger"
      />
    </div>
  );
}
