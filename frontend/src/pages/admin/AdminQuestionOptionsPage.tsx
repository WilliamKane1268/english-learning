import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { testApi } from '@/api/testApi';
import type {
  QuestionOptionResponse,
  QuestionOptionCreateRequest,
  QuestionResponseWithAnswer,
} from '@/types/test';
import {
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Star,
  Search,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function AdminQuestionOptionsPage() {
  const [searchParams] = useSearchParams();
  const initialQuestionId = searchParams.get('questionId') || '';

  const [questionIdInput, setQuestionIdInput] = useState(initialQuestionId);
  const [activeQuestionId, setActiveQuestionId] = useState(initialQuestionId);
  const [questionDetail, setQuestionDetail] = useState<QuestionResponseWithAnswer | null>(null);

  const [options, setOptions] = useState<QuestionOptionResponse[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingOptionId, setEditingOptionId] = useState<string | null>(null);
  const [formData, setFormData] = useState<QuestionOptionCreateRequest>({
    optionContent: '',
    orderIndex: 1,
  });

  const [deleteTarget, setDeleteTarget] = useState<QuestionOptionResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadOptions = useCallback(async () => {
    if (!activeQuestionId) return;

    try {
      setLoading(true);
      const [optList, qDetail] = await Promise.all([
        testApi.getOptionsByQuestionId(activeQuestionId),
        testApi.getQuestionById(activeQuestionId).catch(() => null),
      ]);
      setOptions(optList || []);
      setQuestionDetail(qDetail);
    } catch (err) {
      console.error('Failed to load question options:', err);
      alert('Không thể tải danh sách options cho câu hỏi này. Hãy kiểm tra lại UUID câu hỏi.');
    } finally {
      setLoading(false);
    }
  }, [activeQuestionId]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  const handleSearchQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionIdInput.trim()) return;
    setActiveQuestionId(questionIdInput.trim());
  };

  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingOptionId(null);
    setFormData({
      optionContent: '',
      orderIndex: options.length + 1,
    });
  };

  const handleOpenEdit = (opt: QuestionOptionResponse) => {
    setModalMode('edit');
    setEditingOptionId(opt.id);
    setFormData({
      optionContent: opt.optionContent,
      orderIndex: opt.orderIndex,
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestionId || !formData.optionContent.trim()) return;

    try {
      setSubmitting(true);
      if (modalMode === 'create') {
        await testApi.addOption(activeQuestionId, {
          ...formData,
          optionContent: formData.optionContent.trim(),
        });
      } else if (modalMode === 'edit' && editingOptionId) {
        await testApi.updateOption(editingOptionId, {
          ...formData,
          optionContent: formData.optionContent.trim(),
        });
      }

      setModalMode(null);
      loadOptions();
    } catch (err) {
      console.error('Failed to save option:', err);
      alert('Không thể lưu phương án trả lời.');
    } finally {
      setSubmitting(false);
    }
  };

  // Set this option as correctAnswer for the Question
  const handleSetCorrectAnswer = async (opt: QuestionOptionResponse) => {
    if (!activeQuestionId || !questionDetail) return;

    try {
      setSubmitting(true);
      await testApi.updateQuestion(activeQuestionId, {
        questionContent: questionDetail.questionContent,
        correctAnswer: opt.id, // Save Option UUID as correctAnswer
        orderIndex: questionDetail.orderIndex,
      });

      alert(`Đã thiết lập phương án "${opt.optionContent}" làm đáp án đúng!`);
      loadOptions();
    } catch (err) {
      console.error('Failed to set correct answer:', err);
      alert('Không thể cập nhật đáp án đúng.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteOption = async () => {
    if (!deleteTarget) return;

    try {
      setSubmitting(true);
      await testApi.deleteOption(deleteTarget.id);
      setDeleteTarget(null);
      loadOptions();
    } catch (err) {
      console.error('Failed to delete option:', err);
      alert('Không thể xóa phương án.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Quản lý Phương án (Question Options)</h1>
          <p className="mt-1 text-sm text-slate-400">
            Thêm, sửa, xóa các lựa chọn trắc nghiệm và gán đáp án đúng cho từng câu hỏi.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={handleOpenCreate}
          disabled={!activeQuestionId}
        >
          <Plus className="w-4 h-4 mr-2" /> Thêm Phương án
        </Button>
      </div>

      {/* Question ID Input Toolbar */}
      <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-lg">
        <form onSubmit={handleSearchQuestion} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Nhập UUID câu hỏi (Question ID)..."
              value={questionIdInput}
              onChange={(e) => setQuestionIdInput(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-500 focus:outline-hidden focus:border-purple-500 text-sm font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
          >
            Tải Options
          </button>
        </form>
      </div>

      {/* Active Question Info Card */}
      {questionDetail && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-lg">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-1 block">
            Câu hỏi đang chọn (Câu #{questionDetail.orderIndex})
          </span>
          <h2 className="text-lg font-bold text-white mb-3">{questionDetail.questionContent}</h2>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Đáp án đúng hiện tại:</span>
            <span className="font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
              {questionDetail.correctAnswer || '(Chưa đặt)'}
            </span>
          </div>
        </div>
      )}

      {/* Options List */}
      {loading ? (
        <div className="min-h-[30vh] flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-400">Đang tải danh sách phương án...</p>
        </div>
      ) : !activeQuestionId ? (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-12 text-center text-slate-400">
          Vui lòng nhập Question ID hoặc chuyển từ trang Quản lý Câu hỏi sang để quản lý options.
        </div>
      ) : options.length === 0 ? (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-12 text-center text-slate-400">
          Chưa có lựa chọn trả lời nào cho câu hỏi này. Bấm "Thêm Phương án" để tạo các phương án A, B, C, D!
        </div>
      ) : (
        <div className="space-y-3.5">
          {options.map((opt, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const isCorrect =
              questionDetail?.correctAnswer === opt.id ||
              questionDetail?.correctAnswer === opt.optionContent;

            return (
              <div
                key={opt.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isCorrect
                    ? 'bg-emerald-950/20 border-emerald-500/50 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                      isCorrect
                        ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {letter}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">{opt.optionContent}</h3>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span>Thứ tự: {opt.orderIndex}</span>
                      <span className="font-mono text-[11px] text-slate-500">ID: {opt.id}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {!isCorrect ? (
                    <button
                      type="button"
                      onClick={() => handleSetCorrectAnswer(opt)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-emerald-600 hover:text-white text-emerald-400 border border-slate-700 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5" /> Đặt làm đáp án đúng
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đang là đáp án đúng
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleOpenEdit(opt)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                    title="Chỉnh sửa nội dung"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(opt)}
                    className="p-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 cursor-pointer"
                    title="Xóa phương án"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Thêm Phương Án Mới' : 'Chỉnh Sửa Phương Án'}
      >
        <form onSubmit={handleSubmitForm} className="space-y-4 text-slate-800">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Nội dung phương án lựa chọn *
            </label>
            <textarea
              rows={3}
              required
              placeholder="VD: It helps students acquire critical thinking skills."
              value={formData.optionContent}
              onChange={(e) => setFormData({ ...formData, optionContent: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-purple-600 text-sm font-semibold"
            />
          </div>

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

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setModalMode(null)} disabled={submitting}>
              Hủy
            </Button>
            <Button variant="primary" type="submit" isLoading={submitting}>
              {modalMode === 'create' ? 'Tạo phương án' : 'Lưu thay đổi'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Option Modal */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteOption}
        isLoading={submitting}
        title="Xóa phương án lựa chọn"
        message={`Bạn có chắc muốn xóa phương án "${deleteTarget?.optionContent}"?`}
        confirmText="Xóa vĩnh viễn"
        type="danger"
      />
    </div>
  );
}
