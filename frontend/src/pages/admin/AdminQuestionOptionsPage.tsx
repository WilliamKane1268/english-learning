import { useState, useEffect, useCallback } from 'react';
import { testApi } from '@/api/testApi';
import type {
  TestSummaryResponse,
  TestContentResponse,
  QuestionResponseWithoutAnswer,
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
  Layers,
  HelpCircle,
  Info,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function AdminQuestionOptionsPage() {
  const [tests, setTests] = useState<TestSummaryResponse[]>([]);
  const [selectedTestId, setSelectedTestId] = useState<string>('');
  const [contents, setContents] = useState<TestContentResponse[]>([]);
  const [selectedContentId, setSelectedContentId] = useState<string>('');
  const [questions, setQuestions] = useState<QuestionResponseWithoutAnswer[]>([]);

  const [activeQuestionId, setActiveQuestionId] = useState<string>('');
  const [questionDetail, setQuestionDetail] = useState<QuestionResponseWithAnswer | null>(null);

  const [options, setOptions] = useState<QuestionOptionResponse[]>([]);
  const [loading, setLoading] = useState(false);

  // Direct single-answer edit state for FILL_IN_THE_BLANK
  const [fillAnswerInput, setFillAnswerInput] = useState<string>('');

  // Modal create/edit
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingOptionId, setEditingOptionId] = useState<string | null>(null);
  const [formData, setFormData] = useState<QuestionOptionCreateRequest>({
    optionContent: '',
    orderIndex: 1,
  });

  const [deleteTarget, setDeleteTarget] = useState<QuestionOptionResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Load tests for selector
  useEffect(() => {
    async function initTests() {
      try {
        const res = await testApi.getAllTests(0, 100);
        setTests(res.content || []);
        if (res.content?.length > 0 && !selectedTestId) {
          setSelectedTestId(res.content[0].id);
        }
      } catch (err) {
        console.error('Failed to load tests:', err);
      }
    }
    initTests();
  }, []);

  // When selectedTestId changes, load contents and auto-select first content
  useEffect(() => {
    if (!selectedTestId) {
      setContents([]);
      setSelectedContentId('');
      setQuestions([]);
      setActiveQuestionId('');
      return;
    }
    async function fetchContents() {
      try {
        const data = await testApi.getContentsByTestId(selectedTestId);
        setContents(data || []);
        if (data && data.length > 0) {
          setSelectedContentId(data[0].id);
        } else {
          setSelectedContentId('');
          setQuestions([]);
          setActiveQuestionId('');
        }
      } catch (err) {
        console.error('Failed to load contents:', err);
      }
    }
    fetchContents();
  }, [selectedTestId]);

  // When selectedContentId changes, load questions and auto-select first question
  useEffect(() => {
    if (!selectedContentId) {
      setQuestions([]);
      setActiveQuestionId('');
      return;
    }
    async function fetchQuestions() {
      try {
        const data = await testApi.getQuestionsByContentId(selectedContentId);
        setQuestions(data || []);
        if (data && data.length > 0) {
          setActiveQuestionId(data[0].id);
        } else {
          setActiveQuestionId('');
        }
      } catch (err) {
        console.error('Failed to load questions:', err);
      }
    }
    fetchQuestions();
  }, [selectedContentId]);

  // Load options & question detail
  const loadOptions = useCallback(async () => {
    if (!activeQuestionId) {
      setOptions([]);
      setQuestionDetail(null);
      return;
    }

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
    } finally {
      setLoading(false);
    }
  }, [activeQuestionId]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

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
          optionContent: formData.optionContent.trim(),
          orderIndex: Number(formData.orderIndex) || 1,
        });
      } else if (modalMode === 'edit' && editingOptionId) {
        await testApi.updateOption(editingOptionId, {
          optionContent: formData.optionContent.trim(),
          orderIndex: Number(formData.orderIndex) || 1,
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

  const handleSetCorrectAnswer = async (opt: QuestionOptionResponse) => {
    if (!activeQuestionId || !questionDetail) return;

    try {
      setSubmitting(true);
      await testApi.updateQuestion(activeQuestionId, {
        questionContent: questionDetail.questionContent,
        correctAnswer: opt.id,
        orderIndex: questionDetail.orderIndex,
      });

      alert(`Đã gán phương án "${opt.optionContent}" làm đáp án đúng thành công!`);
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

  const activeContent = contents.find(c => c.id === selectedContentId);
  const isTrueFalseOrOpenEnded =
    activeContent?.questionType === 'TRUE_FALSE_NOT_GIVEN' ||
    activeContent?.questionType === 'OPEN_ENDED';
  const isFillInTheBlank = activeContent?.questionType === 'FILL_IN_THE_BLANK';

  useEffect(() => {
    setFillAnswerInput(questionDetail?.correctAnswer || '');
  }, [questionDetail]);

  const handleSaveFillBlankAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestionId || !questionDetail) return;
    if (!fillAnswerInput.trim()) {
      alert('Vui lòng nhập đáp án đúng.');
      return;
    }

    try {
      setSubmitting(true);
      await testApi.updateQuestion(activeQuestionId, {
        questionContent: questionDetail.questionContent,
        correctAnswer: fillAnswerInput.trim(),
        orderIndex: questionDetail.orderIndex,
      });
      alert('Đã cập nhật đáp án đúng cho câu hỏi điền từ thành công!');
      loadOptions();
    } catch (err) {
      console.error('Failed to update fill-in-the-blank answer:', err);
      alert('Không thể cập nhật đáp án đúng.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Quản lý Phương án (Question Options)
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Duyệt cây Đề thi → Phần thi → Câu hỏi để thêm, sửa, xóa các lựa chọn trắc nghiệm và gán đáp án đúng.
          </p>
        </div>

        {!isFillInTheBlank && (
          <Button
            variant="primary"
            onClick={handleOpenCreate}
            disabled={!activeQuestionId || isTrueFalseOrOpenEnded}
          >
            <Plus className="w-4 h-4 mr-2" /> Thêm Phương án
          </Button>
        )}
      </div>

      {/* Hierarchy Navigation Bar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              1. Chọn Đề kiểm tra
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
              2. Chọn Phần thi (Part)
            </label>
            <select
              value={selectedContentId}
              disabled={!contents.length}
              onChange={(e) => setSelectedContentId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-hidden focus:border-purple-500 disabled:opacity-40 cursor-pointer"
            >
              {contents.map((c, idx) => (
                <option key={c.id} value={c.id}>
                  Part {idx + 1} - {c.title} {c.questionType ? `(${c.questionType})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              3. Chọn Câu hỏi
            </label>
            <select
              value={activeQuestionId}
              disabled={!questions.length}
              onChange={(e) => setActiveQuestionId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-hidden focus:border-purple-500 disabled:opacity-40 cursor-pointer"
            >
              {questions.map((q, idx) => (
                <option key={q.id} value={q.id}>
                  Câu {q.orderIndex || idx + 1}: {q.questionContent.substring(0, 45)}...
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Notice if questionType does not require options */}
      {isTrueFalseOrOpenEnded && (
        <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200 text-sm flex items-center gap-3">
          <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>
            Phần thi này có kiểu câu hỏi <strong>{activeContent?.questionType}</strong>. Loại câu hỏi này lưu trực tiếp đáp án (ví dụ TRUE / FALSE / NOT GIVEN hoặc bài luận) mà không cần tạo Options trong bảng Question Option.
          </span>
        </div>
      )}

      {/* Notice if questionType is FILL_IN_THE_BLANK */}
      {isFillInTheBlank && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-sm flex items-center gap-3">
          <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            Phần thi dạng <strong>FILL_IN_THE_BLANK</strong> chỉ chấp nhận <strong>1 đáp án đúng duy nhất</strong>. Không thể thêm phương án mới — bạn chỉ có thể chỉnh sửa trực tiếp nội dung đáp án đúng bên dưới.
          </span>
        </div>
      )}

      {/* Active Question Info Card */}
      {questionDetail && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
              Nội dung câu hỏi đang chọn:
            </span>
            <p className="mt-2 text-base text-slate-900 dark:text-white font-medium">{questionDetail.questionContent}</p>
          </div>
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div>
              <span>UUID câu hỏi: </span>
              <code className="text-purple-700 dark:text-purple-300 font-mono bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded-md border border-purple-200 dark:border-purple-800/40">
                {questionDetail.id}
              </code>
            </div>
            {questionDetail.correctAnswer && (
              <div>
                <span>Đáp án hiện tại: </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">{questionDetail.correctAnswer}</span>
              </div>
            )}
          </div>

          {isFillInTheBlank && (
            <form onSubmit={handleSaveFillBlankAnswer} className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Chỉnh sửa đáp án đúng (duy nhất)
                </label>
                <input
                  type="text"
                  required
                  value={fillAnswerInput}
                  onChange={(e) => setFillAnswerInput(e.target.value)}
                  placeholder="Nhập nội dung đáp án đúng..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-hidden focus:border-purple-500"
                />
              </div>
              <div className="flex items-end">
                <Button variant="primary" type="submit" isLoading={submitting}>
                  Lưu đáp án đúng
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Options List */}
      {loading ? (
        <div className="min-h-[30vh] flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Đang tải các phương án...</p>
        </div>
      ) : activeQuestionId ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>
              Tổng số phương án: <strong className="text-slate-900 dark:text-white">{options.length}</strong>
            </span>
          </div>

          {options.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm">
              <HelpCircle className="w-10 h-10 mx-auto mb-2 text-slate-400 dark:text-slate-600" />
              {isTrueFalseOrOpenEnded
                ? `Câu hỏi kiểu ${activeContent?.questionType} không sử dụng Question Options.`
                : isFillInTheBlank
                ? 'Câu hỏi kiểu FILL_IN_THE_BLANK chỉ sử dụng 1 đáp án đúng duy nhất (chỉnh sửa ở ô phía trên).'
                : 'Chưa có phương án nào cho câu hỏi này. Bấm nút "Thêm Phương án" để tạo lựa chọn.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {options.map((opt, idx) => {
                const isCorrect = questionDetail?.correctAnswer === opt.id;
                const letter = String.fromCharCode(65 + idx);

                return (
                  <div
                    key={opt.id}
                    className="p-5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1 pr-4">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 ${
                          isCorrect
                            ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/40 ring-2 ring-emerald-500/20'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {letter}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {opt.optionContent}
                          </p>
                          {isCorrect && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" /> Đáp án đúng
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Thứ tự: {opt.orderIndex} • UUID: <span className="font-mono">{opt.id}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!isCorrect && (
                        <button
                          type="button"
                          onClick={() => handleSetCorrectAnswer(opt)}
                          title="Đặt làm đáp án đúng"
                          className="px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>Đặt đáp án đúng</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleOpenEdit(opt)}
                        className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Chỉnh sửa nội dung"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {!isFillInTheBlank && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(opt)}
                          className="p-2 rounded-xl text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="Xóa phương án"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="p-16 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-slate-500">
          <Layers className="w-12 h-12 mx-auto mb-3 text-slate-400 dark:text-slate-600" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">Vui lòng chọn Câu hỏi để quản lý Options</h3>
        </div>
      )}

      {/* Modal Create / Edit Option */}
      <Modal
        isOpen={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Thêm Phương án mới' : 'Chỉnh sửa Phương án'}
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Nội dung phương án *
            </label>
            <textarea
              required
              rows={3}
              placeholder="Nhập nội dung lựa chọn trả lời..."
              value={formData.optionContent}
              onChange={(e) => setFormData({ ...formData, optionContent: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Thứ tự hiển thị (Order Index)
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
        onConfirm={handleDeleteOption}
        isLoading={submitting}
        title="Xác nhận xóa phương án"
        message={`Bạn có chắc chắn muốn xóa phương án "${deleteTarget?.optionContent}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa phương án"
        cancelText="Hủy"
        type="danger"
      />
    </div>
  );
}
