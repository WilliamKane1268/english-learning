import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  Layers,
  HelpCircle,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function AdminQuestionsPage() {
  const [searchParams] = useSearchParams();
  const contentIdParam = searchParams.get('contentId');

  const [tests, setTests] = useState<TestSummaryResponse[]>([]);
  const [selectedTestId, setSelectedTestId] = useState<string>('');
  const [contents, setContents] = useState<TestContentResponse[]>([]);
  const [selectedContentId, setSelectedContentId] = useState<string>(contentIdParam || '');

  const [questions, setQuestions] = useState<QuestionResponseWithAnswer[]>([]);
  const [optionsMap, setOptionsMap] = useState<Record<string, Record<string, string>>>({});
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
        if (res.content?.length > 0 && !selectedTestId) {
          setSelectedTestId(res.content[0].id);
        }
      } catch (err) {
        console.error('Failed to load tests list:', err);
      }
    }
    initTests();
  }, []);

  // When selectedTestId changes, reload contents and reset selectedContentId
  useEffect(() => {
    if (!selectedTestId) {
      setContents([]);
      setSelectedContentId('');
      setQuestions([]);
      return;
    }

    async function fetchContents() {
      try {
        const data = await testApi.getContentsByTestId(selectedTestId);
        setContents(data || []);
        if (data && data.length > 0) {
          // Select first content of this test
          setSelectedContentId(data[0].id);
        } else {
          setSelectedContentId('');
          setQuestions([]);
        }
      } catch (err) {
        console.error('Failed to load contents for test:', err);
      }
    }
    fetchContents();
  }, [selectedTestId]);

  // Load questions for selectedContentId
  const loadQuestions = useCallback(async () => {
    if (!selectedContentId) {
      setQuestions([]);
      return;
    }

    try {
      setLoading(true);
      const list = await testApi.getQuestionsByContentId(selectedContentId);
      const fullList = await Promise.all(
        list.map((q) =>
          testApi.getQuestionById(q.id).catch(() => ({
            id: q.id,
            questionContent: q.questionContent,
            correctAnswer: '',
            orderIndex: q.orderIndex,
          }))
        )
      );

      // Load options for all questions to resolve UUID answers
      const newOptionsMap: Record<string, Record<string, string>> = {};
      await Promise.all(
        fullList.map(async (q) => {
          try {
            const opts = await testApi.getOptionsByQuestionId(q.id);
            if (opts && opts.length > 0) {
              newOptionsMap[q.id] = opts.reduce((acc, opt) => {
                acc[opt.id] = opt.optionContent;
                return acc;
              }, {} as Record<string, string>);
            }
          } catch {
            // Options might not exist for non-MCQ
          }
        })
      );

      setOptionsMap(newOptionsMap);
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
          questionContent: formData.questionContent.trim(),
          correctAnswer: formData.correctAnswer.trim(),
          orderIndex: Number(formData.orderIndex) || 1,
        });
      } else if (modalMode === 'edit' && editingQuestionId) {
        await testApi.updateQuestion(editingQuestionId, {
          questionContent: formData.questionContent.trim(),
          correctAnswer: formData.correctAnswer.trim(),
          orderIndex: Number(formData.orderIndex) || 1,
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

  // Helper to format correct answer text
  const formatCorrectAnswer = (q: QuestionResponseWithAnswer) => {
    if (!q.correctAnswer || !q.correctAnswer.trim()) {
      return <span className="text-amber-600 dark:text-amber-400 font-semibold italic">(Chưa gán)</span>;
    }

    const qOpts = optionsMap[q.id];
    if (qOpts && qOpts[q.correctAnswer]) {
      return (
        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
          {qOpts[q.correctAnswer]} <span className="text-slate-400 font-mono text-[10px]">({q.correctAnswer.slice(0, 8)}...)</span>
        </span>
      );
    }

    return <span className="text-emerald-600 dark:text-emerald-400 font-bold">{q.correctAnswer}</span>;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Quản lý Câu hỏi (Questions)</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Quản lý nội dung câu hỏi, thiết lập đáp án đúng và phân bổ theo từng phần thi (TestContent).
          </p>
        </div>

        <Button variant="primary" onClick={handleOpenCreate} disabled={!selectedContentId}>
          <Plus className="w-4 h-4 mr-2" /> Thêm Câu hỏi
        </Button>
      </div>

      {/* Hierarchy Selector */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            1. Chọn Đề thi
          </label>
          <select
            value={selectedTestId}
            onChange={(e) => setSelectedTestId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-hidden focus:border-purple-500 cursor-pointer"
          >
            {tests.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            2. Chọn TestContent (Phần bài thi)
          </label>
          <select
            value={selectedContentId}
            disabled={!contents.length}
            onChange={(e) => setSelectedContentId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-hidden focus:border-purple-500 disabled:opacity-40 cursor-pointer"
          >
            {contents.map((c, idx) => (
              <option key={c.id} value={c.id}>
                #{idx + 1} - {c.title} {c.questionType ? `(${c.questionType})` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Questions List */}
      {loading ? (
        <div className="min-h-[30vh] flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Đang tải danh sách câu hỏi...</p>
        </div>
      ) : selectedContentId ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>
              Tổng số câu hỏi: <strong className="text-slate-900 dark:text-white">{questions.length}</strong>
            </span>
          </div>

          {questions.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm">
              <HelpCircle className="w-10 h-10 mx-auto mb-2 text-slate-400 dark:text-slate-600" />
              Chưa có câu hỏi nào trong phần thi này. Bấm nút &quot;Thêm Câu hỏi&quot; để tạo mới.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="p-5 flex items-start justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-500/30 flex items-center justify-center font-black text-xs shrink-0 mt-0.5">
                      {q.orderIndex || idx + 1}
                    </div>

                    <div className="space-y-1.5 flex-1 min-w-0">
                      <h4 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                        {q.questionContent}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-slate-500 dark:text-slate-400">Đáp án đúng:</span>
                        {formatCorrectAnswer(q)}
                        <span className="text-slate-400 dark:text-slate-600">•</span>
                        <span className="text-slate-500 font-mono text-[11px]">ID: {q.id}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(q)}
                      className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(q)}
                      className="p-2 rounded-xl text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="p-16 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-slate-500">
          <Layers className="w-12 h-12 mx-auto mb-3 text-slate-400 dark:text-slate-600" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">Vui lòng chọn Phần bài thi (TestContent)</h3>
        </div>
      )}

      {/* Modal Create / Edit */}
      <Modal
        isOpen={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Thêm Câu hỏi mới' : 'Chỉnh sửa Câu hỏi'}
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Nội dung câu hỏi *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Nhập nội dung câu hỏi..."
              value={formData.questionContent}
              onChange={(e) => setFormData({ ...formData, questionContent: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Đáp án đúng (Correct Answer)
            </label>
            <input
              type="text"
              placeholder="Nhập text đáp án hoặc UUID của Option đúng..."
              value={formData.correctAnswer}
              onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:border-purple-500"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Đối với True/False nhập: TRUE, FALSE, NOT GIVEN. Đối với Trắc nghiệm, bạn có thể gán ở trang Quản lý Phương án.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Thứ tự (Order Index)
            </label>
            <input
              type="number"
              min={1}
              value={formData.orderIndex}
              onChange={(e) => setFormData({ ...formData, orderIndex: parseInt(e.target.value) || 1 })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:border-purple-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button variant="secondary" onClick={() => setModalMode(null)} type="button">
              Hủy
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Đang lưu...' : modalMode === 'create' ? 'Tạo mới' : 'Lưu thay đổi'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteQuestion}
        isLoading={submitting}
        title="Xác nhận xóa câu hỏi"
        message={`Bạn có chắc chắn muốn xóa câu hỏi "${deleteTarget?.questionContent}"? Các phương án và câu trả lời liên quan sẽ bị xóa theo.`}
        confirmText="Xóa câu hỏi"
        cancelText="Hủy"
        type="danger"
      />
    </div>
  );
}
