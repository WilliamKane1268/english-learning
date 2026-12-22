import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { testApi } from '@/api/testApi';
import { testAttemptApi } from '@/api/testAttemptApi';
import { useAuth } from '@/context/AuthContext';
import type { TestResponse, TestContentResponse } from '@/types/test';
import {
  Clock,
  Sparkles,
  ArrowLeft,
  Play,
  FileText,
  Volume2,
  AlertTriangle,
  Lock,
  LogIn,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function TestDetailPage() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { account, accountId, isAuthenticated } = useAuth();

  const [test, setTest] = useState<TestResponse | null>(null);
  const [contents, setContents] = useState<TestContentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  useEffect(() => {
    if (!testId) return;

    let isMounted = true;
    async function loadTestDetail() {
      try {
        setLoading(true);
        setError(null);
        const [testData, contentsData] = await Promise.all([
          testApi.getTestById(testId!),
          testApi.getContentsByTestId(testId!),
        ]);

        if (isMounted) {
          setTest(testData);
          setContents(contentsData);
        }
      } catch (err: unknown) {
        console.error('Failed to load test details:', err);
        const apiErr = err as { message?: string };
        if (isMounted) {
          setError(apiErr?.message || 'Không thể tải thông tin bài kiểm tra.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadTestDetail();
    return () => {
      isMounted = false;
    };
  }, [testId]);

  const handleStartExam = async () => {
    if (!isAuthenticated || !accountId) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (!testId) return;

    // Check VIP permission
    if (test?.accessLevel === 'VIP' && account?.subscriptionPlan !== 'VIP') {
      alert('Bài kiểm tra này chỉ dành riêng cho tài khoản gói VIP. Vui lòng nâng cấp tài khoản để làm bài.');
      return;
    }

    try {
      setStarting(true);
      const attempt = await testAttemptApi.startTestAttempt(testId, accountId);
      setConfirmModalOpen(false);
      // Navigate to exam room with resultId
      navigate(`/tests/${testId}/exam/${attempt.resultId}`);
    } catch (err: unknown) {
      console.error('Failed to start test:', err);
      const apiErr = err as { message?: string };
      alert(apiErr?.message || 'Không thể bắt đầu bài kiểm tra. Vui lòng thử lại sau.');
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-500">Đang chuẩn bị thông tin bài thi...</p>
      </div>
    );
  }

  if (error || !test) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mb-4">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Không tìm thấy bài kiểm tra</h2>
        <p className="text-sm text-slate-500 mb-6">{error || 'Bài thi này không tồn tại hoặc đã bị xóa.'}</p>
        <Button variant="primary" onClick={() => navigate('/tests')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại danh sách bài thi
        </Button>
      </div>
    );
  }

  const isVipBlocked = test.accessLevel === 'VIP' && account?.subscriptionPlan !== 'VIP';

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Back button */}
      <button
        onClick={() => navigate('/tests')}
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Quay lại Thư viện
      </button>

      {/* Test Hero Overview */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-10 shadow-xs relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200">
              {test.skillType}
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-xl bg-slate-100 text-slate-700">
              Trình độ {test.testLevel}
            </span>
            {test.accessLevel === 'VIP' && (
              <span className="flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-xl bg-amber-100 text-amber-800 border border-amber-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> VIP
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-sm font-bold text-slate-600 bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-100">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span>Thời lượng: {test.durationMinutes} phút</span>
          </div>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
          {test.title}
        </h1>

        <p className="mt-4 text-base text-slate-600 leading-relaxed">
          {test.description || 'Bài kiểm tra tiêu chuẩn đánh giá chính xác năng lực ngoại ngữ của bạn với hệ thống câu hỏi phong phú và chấm điểm tự động.'}
        </p>

        {/* Start button or VIP blocker */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Cấu trúc đề thi</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5">
              Bao gồm {contents.length} phần thi (Passages / Audios)
            </p>
          </div>

          {!isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 flex items-center gap-2">
                <Lock className="w-4 h-4" /> Yêu cầu đăng nhập để làm bài
              </span>
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/login', { state: { from: location } })}
              >
                <LogIn className="w-4 h-4 mr-2" /> Đăng nhập để làm bài
              </Button>
            </div>
          ) : isVipBlocked ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200 flex items-center gap-2">
                <Lock className="w-4 h-4" /> Chỉ dành cho VIP
              </span>
              <Button variant="primary" onClick={() => navigate('/profile')}>
                Nâng cấp VIP ngay
              </Button>
            </div>
          ) : (
            <Button
              variant="primary"
              size="lg"
              className="px-8 shadow-lg shadow-indigo-600/20"
              onClick={() => setConfirmModalOpen(true)}
            >
              <Play className="w-5 h-5 mr-2 fill-current" /> Bắt đầu làm bài
            </Button>
          )}
        </div>
      </div>

      {/* Test Sections Outline */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Các phần thi trong đề</h3>
        {contents.length === 0 ? (
          <p className="text-sm text-slate-400">Đang chuẩn bị dữ liệu chi tiết cho đề thi này.</p>
        ) : (
          <div className="space-y-3">
            {contents.map((item, idx) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 flex items-center justify-between"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.questionType || 'Trắc nghiệm'} {item.mediaUrl ? '• Có kèm Audio' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-400 text-xs">
                  {item.mediaUrl && <Volume2 className="w-4 h-4 text-indigo-500" />}
                  {item.passageContent && <FileText className="w-4 h-4 text-emerald-500" />}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={handleStartExam}
        isLoading={starting}
        title="Bắt đầu làm bài thi"
        message={`Thời gian làm bài sẽ được tính ngay khi bạn bấm xác nhận (${test.durationMinutes} phút). Trong quá trình làm bài, hệ thống sẽ tự động lưu lại các câu trả lời của bạn. Bạn đã sẵn sàng chưa?`}
        confirmText="Vào phòng thi ngay"
        cancelText="Để sau"
        type="info"
      />
    </div>
  );
}
