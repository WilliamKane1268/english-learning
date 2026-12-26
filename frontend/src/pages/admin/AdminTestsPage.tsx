import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { testApi } from '@/api/testApi';
import { testResultApi } from '@/api/testResultApi';
import type {
  TestSummaryResponse,
  TestCreateRequest,
  SkillType,
  TestLevel,
  AccessLevel,
} from '@/types/test';
import {
  Search,
  Clock,
  Edit2,
  Trash2,
  Layers,
  Download,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function AdminTestsPage() {
  const navigate = useNavigate();

  const [tests, setTests] = useState<TestSummaryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  // Create / Edit modal
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [formData, setFormData] = useState<TestCreateRequest>({
    title: '',
    description: '',
    skillType: 'READING',
    accessLevel: 'FREE',
    durationMinutes: 45,
    testLevel: 'INTERMEDIATE',
  });

  // Delete & export state
  const [deleteTarget, setDeleteTarget] = useState<TestSummaryResponse | null>(null);
  const [exportingTestId, setExportingTestId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadTests = useCallback(async () => {
    try {
      setLoading(true);
      let res;
      if (searchKeyword.trim()) {
        res = await testApi.searchTests(searchKeyword.trim(), currentPage, pageSize);
      } else {
        res = await testApi.getAllTests(currentPage, pageSize);
      }

      setTests(res.content || []);
      setTotalPages(res.totalPages || 0);
      setTotalElements(res.totalElements || 0);
    } catch (err) {
      console.error('Failed to load tests:', err);
    } finally {
      setLoading(false);
    }
  }, [searchKeyword, currentPage]);

  useEffect(() => {
    loadTests();
  }, [loadTests]);

  const handleExportResults = async (t: TestSummaryResponse) => {
    try {
      setExportingTestId(t.id);
      const res = await testResultApi.getTestResultsForAdmin(t.id, 0, 1000);
      const rows = res.content || [];

      if (rows.length === 0) {
        alert(`Chưa có lượt làm bài nào cho đề "${t.title}".`);
        return;
      }

      const escapeCsv = (value: unknown) => {
        const str = value === null || value === undefined ? '' : String(value);
        return `"${str.replace(/"/g, '""')}"`;
      };

      const headers = [
        'STT',
        'Result ID',
        'Account ID',
        'Tên học viên',
        'Email học viên',
        'Test ID',
        'Tên đề thi',
        'Điểm (/10)',
        'Số câu đúng',
        'Tổng số câu',
        'Trạng thái',
        'Thời gian bắt đầu',
        'Thời gian hoàn thành',
      ];

      const csvLines = [
        headers.map(escapeCsv).join(','),
        ...rows.map((r, idx) =>
          [
            idx + 1,
            r.resultId,
            r.accountId || '',
            r.accountName || '',
            r.accountEmail || '',
            r.testId,
            r.title || t.title,
            r.score !== null && r.score !== undefined ? r.score : '',
            r.correctAnswers,
            r.totalQuestions,
            r.status,
            r.startedAt || '',
            r.completedAt || '',
          ]
            .map(escapeCsv)
            .join(',')
        ),
      ];

      const bom = '\uFEFF';
      const blob = new Blob([bom + csvLines.join('\r\n')], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const slug = t.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40);
      const dateStr = new Date().toISOString().slice(0, 10);

      const link = document.createElement('a');
      link.href = url;
      link.download = `ket-qua-${slug || 'test'}-${dateStr}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      console.error('Failed to export test results:', err);
      const apiErr = err as { response?: { data?: { message?: string } }; message?: string };
      alert(apiErr?.response?.data?.message || apiErr?.message || 'Không thể xuất kết quả làm bài.');
    } finally {
      setExportingTestId(null);
    }
  };

  const handleOpenEdit = async (t: TestSummaryResponse) => {
    try {
      setSubmitting(true);
      const detail = await testApi.getTestById(t.id);
      setEditingTestId(t.id);
      setFormData({
        title: detail.title,
        description: detail.description || '',
        skillType: detail.skillType,
        accessLevel: detail.accessLevel,
        durationMinutes: detail.durationMinutes,
        testLevel: detail.testLevel,
      });
      setModalMode('edit');
    } catch (err) {
      console.error('Failed to fetch test for edit:', err);
      alert('Không thể tải chi tiết bài thi để chỉnh sửa.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    try {
      setSubmitting(true);
      const payload = {
        title: formData.title.trim(),
        description: formData.description?.trim() || '',
        skillType: formData.skillType,
        accessLevel: formData.accessLevel,
        durationMinutes: Number(formData.durationMinutes) || 30,
        testLevel: formData.testLevel,
      };

      if (modalMode === 'create') {
        await testApi.createTest(payload);
      } else if (modalMode === 'edit' && editingTestId) {
        await testApi.updateTest(editingTestId, payload);
      }

      setModalMode(null);
      loadTests();
    } catch (err: unknown) {
      console.error('Failed to save test:', err);
      const apiErr = err as { response?: { data?: { message?: string } }; message?: string };
      alert(apiErr?.response?.data?.message || apiErr?.message || 'Không thể lưu thông tin bài thi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTest = async () => {
    if (!deleteTarget) return;

    try {
      setSubmitting(true);
      await testApi.deleteTest(deleteTarget.id);
      setDeleteTarget(null);
      loadTests();
    } catch (err: unknown) {
      console.error('Failed to delete test:', err);
      const apiErr = err as { response?: { data?: { message?: string } }; message?: string };
      alert(apiErr?.response?.data?.message || apiErr?.message || 'Không thể xóa bài kiểm tra.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Quản lý Đề kiểm tra</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tạo mới, chỉnh sửa thông tin đề thi, thời lượng và mức độ truy cập (FREE / VIP).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="primary" onClick={() => navigate('/admin/tests/create')}>
            <Layers className="w-4 h-4 mr-2" /> Tạo Đề thi All-in-One
          </Button>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Tìm kiếm bài thi theo tiêu đề..."
            value={searchKeyword}
            onChange={(e) => {
              setSearchKeyword(e.target.value);
              setCurrentPage(0);
            }}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-purple-500 text-sm font-medium"
          />
        </div>
      </div>

      {/* Tests Table */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Đang tải danh sách bài thi...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>
              Tổng số bài thi: <strong className="text-slate-900 dark:text-white">{totalElements}</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm text-slate-700 dark:text-slate-300">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-4 px-6">Tên đề thi</th>
                  <th className="py-4 px-6">Kỹ năng</th>
                  <th className="py-4 px-6">Trình độ</th>
                  <th className="py-4 px-6">Thời lượng</th>
                  <th className="py-4 px-6">Quyền truy cập</th>
                  <th className="py-4 px-6 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/60 font-medium">
                {tests.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-6">
                      <span className="font-bold text-slate-900 dark:text-white block">{t.title}</span>
                      <span className="text-[11px] text-slate-500 font-mono">ID: {t.id}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30">
                        {t.skillType}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs font-semibold text-slate-700 dark:text-slate-300">{t.testLevel}</td>
                    <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        <span>{t.durationMinutes} phút</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                          t.accessLevel === 'VIP'
                            ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {t.accessLevel}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleExportResults(t)}
                          disabled={exportingTestId === t.id}
                          className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 disabled:opacity-40 cursor-pointer"
                          title="Xuất bản lưu kết quả làm bài (CSV)"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/test-contents?testId=${t.id}`)}
                          className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer"
                          title="Quản lý Contents"
                        >
                          <Layers className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(t)}
                          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Chỉnh sửa bài thi"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
                          className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          title="Xóa bài thi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-500 dark:text-slate-400">
                Trang {currentPage + 1} / {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={currentPage === 0}
                  onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Trước
                </button>
                <button
                  disabled={currentPage >= totalPages - 1}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Test Modal */}
      <Modal
        isOpen={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Tạo Đề Kiểm Tra Mới' : 'Chỉnh Sửa Đề Kiểm Tra'}
      >
        <form onSubmit={handleSubmitForm} className="space-y-4 text-slate-800">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Tiêu đề bài kiểm tra *
            </label>
            <input
              type="text"
              required
              placeholder="VD: IELTS Reading Practice Test 1"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-purple-600 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Mô tả chi tiết
            </label>
            <textarea
              rows={3}
              placeholder="Mô tả nội dung, lưu ý khi làm bài..."
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-purple-600 text-sm font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Kỹ năng (Skill) *
              </label>
              <select
                value={formData.skillType}
                onChange={(e) => setFormData({ ...formData, skillType: e.target.value as SkillType })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer"
              >
                <option value="LISTENING">Listening</option>
                <option value="READING">Reading</option>
                <option value="WRITING">Writing</option>
                <option value="SPEAKING">Speaking</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Thời lượng (phút) *
              </label>
              <input
                type="number"
                required
                min={1}
                max={300}
                value={formData.durationMinutes}
                onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) || 30 })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Cấp độ (Test Level) *
              </label>
              <select
                value={formData.testLevel}
                onChange={(e) => setFormData({ ...formData, testLevel: e.target.value as TestLevel })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer"
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
                <option value="A1">A1</option>
                <option value="A2">A2</option>
                <option value="B1">B1</option>
                <option value="B2">B2</option>
                <option value="C1">C1</option>
                <option value="C2">C2</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Quyền truy cập *
              </label>
              <select
                value={formData.accessLevel}
                onChange={(e) => setFormData({ ...formData, accessLevel: e.target.value as AccessLevel })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer"
              >
                <option value="FREE">Miễn phí (FREE)</option>
                <option value="VIP">Dành cho VIP</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setModalMode(null)} disabled={submitting}>
              Hủy
            </Button>
            <Button variant="primary" type="submit" isLoading={submitting}>
              {modalMode === 'create' ? 'Tạo đề thi' : 'Lưu thay đổi'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Test Modal */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteTest}
        isLoading={submitting}
        title="Xóa đề kiểm tra"
        message={`Bạn có chắc chắn muốn xóa bài thi "${deleteTarget?.title}"? Toàn bộ TestContent, câu hỏi và đáp án liên quan sẽ bị xóa theo.`}
        confirmText="Xóa đề thi"
        type="danger"
      />
    </div>
  );
}
