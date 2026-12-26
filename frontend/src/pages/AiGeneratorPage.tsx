import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { aiGenerationApi } from '@/api/aiGenerationApi';
import { useAuth } from '@/context/AuthContext';
import type { TestLevel } from '@/types/test';
import {
  Video,
  FileText,
  Sparkles,
  Upload,
  AlertCircle,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const LEVELS: TestLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

export default function AiGeneratorPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<'youtube' | 'pdf'>('youtube');

  // YouTube Form state
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [youtubeTitle, setYoutubeTitle] = useState('');
  const [youtubeDesc, setYoutubeDesc] = useState('');
  const [youtubeTranscript, setYoutubeTranscript] = useState('');
  const [youtubeLevel, setYoutubeLevel] = useState<TestLevel>('B2');
  const [youtubeQuestionCount, setYoutubeQuestionCount] = useState(5);

  // PDF Form state
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfDesc, setPdfDesc] = useState('');
  const [pdfLevel, setPdfLevel] = useState<TestLevel>('B2');
  const [pdfQuestionCount, setPdfQuestionCount] = useState(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleYoutubeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!youtubeUrl.trim() || !youtubeTitle.trim()) {
      alert('Vui lòng nhập đầy đủ URL YouTube và tiêu đề bài thi.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await aiGenerationApi.generateTestFromYoutube({
        youtubeUrl: youtubeUrl.trim(),
        title: youtubeTitle.trim(),
        description: youtubeDesc.trim() || 'Bài kiểm tra tạo tự động từ video YouTube',
        testLevel: youtubeLevel,
        questionCount: youtubeQuestionCount,
        transcript: youtubeTranscript.trim() || undefined,
      });

      alert('Tạo bài kiểm tra AI từ YouTube thành công!');
      navigate(`/tests/${res.id}`);
    } catch (err: unknown) {
      console.error('Failed to generate test from YouTube:', err);
      const apiErr = err as { response?: { data?: { message?: string } }; message?: string };
      setError(apiErr?.response?.data?.message || apiErr?.message || 'Không thể tạo đề từ video YouTube này. Vui lòng kiểm tra lại URL hoặc phụ đề tiếng Anh.');
    } finally {
      setLoading(false);
    }
  };

  const handlePdfSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!pdfFile || !pdfTitle.trim()) {
      alert('Vui lòng chọn file PDF và nhập tiêu đề bài thi.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await aiGenerationApi.generateTestFromPdf(pdfFile, {
        title: pdfTitle.trim(),
        description: pdfDesc.trim() || 'Bài kiểm tra tạo tự động từ tài liệu PDF',
        testLevel: pdfLevel,
        questionCount: pdfQuestionCount,
      });

      try {
        const stored = JSON.parse(localStorage.getItem('el_pdf_generated_tests') || '[]');
        if (Array.isArray(stored) && !stored.includes(res.id)) {
          localStorage.setItem('el_pdf_generated_tests', JSON.stringify([...stored, res.id]));
        }
      } catch {
        // ignore storage failure
      }

      alert('Tạo bài kiểm tra AI từ file PDF thành công!');
      navigate(`/tests/${res.id}`);
    } catch (err: unknown) {
      console.error('Failed to generate test from PDF:', err);
      const apiErr = err as { response?: { data?: { message?: string } }; message?: string };
      setError(apiErr?.response?.data?.message || apiErr?.message || 'Không thể xử lý file PDF. Vui lòng thử lại với file có chứa văn bản tiếng Anh.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300 pb-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-50 text-purple-700 text-xs font-bold border border-purple-200">
          <Sparkles className="w-4 h-4" />
          <span>Gemini AI Engine Powered</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          AI Test Generator
        </h1>
        <p className="text-slate-500 text-sm max-w-lg mx-auto">
          Tạo tự động đề kiểm tra tiếng Anh chuẩn format với các câu hỏi trắc nghiệm, đáp án và giải thích từ nội dung đa phương tiện.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl max-w-md mx-auto">
        <button
          type="button"
          onClick={() => { setActiveTab('youtube'); setError(null); }}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'youtube'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Video className="w-4 h-4 text-red-500" />
          <span>YouTube Video</span>
        </button>

        <button
          type="button"
          onClick={() => { setActiveTab('pdf'); setError(null); }}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'pdf'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4 text-indigo-600" />
          <span>Tài liệu PDF</span>
        </button>
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-500" />
          <div className="flex-1">
            <p className="font-bold">Không thể tạo đề thi</p>
            <p className="text-xs text-rose-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* YouTube Form */}
      {activeTab === 'youtube' && (
        <form onSubmit={handleYoutubeSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-md space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Đường dẫn YouTube URL *
            </label>
            <input
              type="url"
              required
              placeholder="https://www.youtube.com/watch?v=..."
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-hidden focus:border-purple-600 focus:bg-white transition-all"
            />
            <p className="text-[11px] text-slate-400">Hỗ trợ các video tiếng Anh có phụ đề (English transcripts).</p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Tiêu đề bài kiểm tra *
            </label>
            <input
              type="text"
              required
              placeholder="Ví dụ: IELTS Listening - Daily Conversation"
              value={youtubeTitle}
              onChange={(e) => setYoutubeTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-hidden focus:border-purple-600 focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Mô tả bài thi
            </label>
            <textarea
              rows={3}
              placeholder="Mô tả nội dung bài thi hoặc mục tiêu học tập..."
              value={youtubeDesc}
              onChange={(e) => setYoutubeDesc(e.target.value)}
              className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-hidden focus:border-purple-600 focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Nội dung Transcript dự phòng (tùy chọn)
            </label>
            <textarea
              rows={5}
              placeholder="Dán nội dung transcript tiếng Anh tại đây nếu video không tự lấy được phụ đề..."
              value={youtubeTranscript}
              onChange={(e) => setYoutubeTranscript(e.target.value)}
              className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-hidden focus:border-purple-600 focus:bg-white transition-all"
            />
            <p className="text-[11px] text-slate-400">
              Hệ thống sẽ ưu tiên tự truy xuất transcript từ YouTube; nếu thất bại và bạn có nhập nội dung ở đây thì sẽ dùng nội dung này để tạo đề.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Trình độ mục tiêu
              </label>
              <select
                value={youtubeLevel}
                onChange={(e) => setYoutubeLevel(e.target.value as TestLevel)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-hidden focus:border-purple-600 focus:bg-white transition-all"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Số lượng câu hỏi (1 - 10)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={youtubeQuestionCount}
                onChange={(e) => setYoutubeQuestionCount(parseInt(e.target.value) || 5)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-hidden focus:border-purple-600 focus:bg-white transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm shadow-xl shadow-purple-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" />
                <span>AI đang phân tích video và tạo đề...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Khởi tạo Bài thi từ YouTube</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* PDF Form */}
      {activeTab === 'pdf' && (
        <form onSubmit={handlePdfSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-md space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Tải lên tài liệu PDF *
            </label>
            <div className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50/50">
              <input
                type="file"
                accept=".pdf,application/pdf"
                required
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setPdfFile(e.target.files[0]);
                  }
                }}
                className="hidden"
                id="pdf-upload"
              />
              <label htmlFor="pdf-upload" className="cursor-pointer space-y-2 block">
                <Upload className="w-8 h-8 text-indigo-500 mx-auto" />
                <p className="text-sm font-bold text-slate-800">
                  {pdfFile ? pdfFile.name : 'Bấm vào đây để chọn file PDF'}
                </p>
                <p className="text-xs text-slate-400">
                  {pdfFile
                    ? `Dung lượng: ${(pdfFile.size / 1024 / 1024).toFixed(2)} MB`
                    : 'Hỗ trợ file PDF tài liệu đọc, bài báo, giáo trình...'}
                </p>
              </label>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Tiêu đề bài kiểm tra *
            </label>
            <input
              type="text"
              required
              placeholder="Ví dụ: IELTS Reading - Environmental Conservation"
              value={pdfTitle}
              onChange={(e) => setPdfTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-hidden focus:border-indigo-600 focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Mô tả bài thi
            </label>
            <textarea
              rows={3}
              placeholder="Mô tả nội dung tài liệu..."
              value={pdfDesc}
              onChange={(e) => setPdfDesc(e.target.value)}
              className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-hidden focus:border-indigo-600 focus:bg-white transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Trình độ mục tiêu
              </label>
              <select
                value={pdfLevel}
                onChange={(e) => setPdfLevel(e.target.value as TestLevel)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-hidden focus:border-indigo-600 focus:bg-white transition-all"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Số lượng câu hỏi (1 - 10)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={pdfQuestionCount}
                onChange={(e) => setPdfQuestionCount(parseInt(e.target.value) || 5)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-hidden focus:border-indigo-600 focus:bg-white transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white font-black text-sm shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" />
                <span>AI đang đọc hiểu PDF và soạn thảo đề thi...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Khởi tạo Bài thi từ PDF</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
