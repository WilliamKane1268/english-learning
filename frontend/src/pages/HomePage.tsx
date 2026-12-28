import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { testApi } from '@/api/testApi';
import type { TestSummaryResponse } from '@/types/test';
import {
  Sparkles,
  ArrowRight,
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  BrainCircuit,
} from 'lucide-react';
import Badge from '@/components/common/Badge';

export default function HomePage() {
  const [featuredTests, setFeaturedTests] = useState<TestSummaryResponse[]>([]);

  useEffect(() => {
    let isMounted = true;
    async function loadFeatured() {
      try {
        const res = await testApi.getAllTests(0, 4);
        if (isMounted) {
          setFeaturedTests(res.content || []);
        }
      } catch (err) {
        console.warn('Failed to load featured tests:', err);
      }
    }
    loadFeatured();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-16 animate-in fade-in duration-300 pb-12">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 text-white p-8 sm:p-12 lg:p-16 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Nền tảng Luyện thi Tiếng Anh Chuẩn Quốc Tế & AI Test Generator</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15]">
            Chinh phục <span className="bg-gradient-to-r from-teal-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">IELTS & TOEIC</span> với công nghệ tương lai.
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl font-normal">
            Trải nghiệm không gian thi chuẩn hóa 4 kỹ năng Listening, Reading, Writing, Speaking.
            Tự động tạo bài kiểm tra từ video YouTube và tài liệu PDF với AI.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <Link
              to="/tests"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
            >
              <span>Bắt đầu làm bài ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/ai-generator"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-bold text-sm backdrop-blur-md transition-colors"
            >
              <BrainCircuit className="w-4 h-4 text-purple-400" />
              <span>AI Test Generator</span>
            </Link>
          </div>

          {/* Quick stats banner */}
          <div className="pt-8 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-3 gap-6 text-slate-300 text-xs sm:text-sm">
            <div>
              <p className="text-2xl font-black text-white">400+</p>
              <p className="text-slate-400 font-medium">Đề luyện thi thực tế</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">AI Instant</p>
              <p className="text-slate-400 font-medium">Tạo đề YouTube & PDF</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">SRS Flashcards</p>
              <p className="text-slate-400 font-medium">Ghi nhớ từ vựng vĩnh viễn</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 SKILLS SHOWCASE */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Toàn diện 4 Kỹ năng Tiếng Anh
          </h2>
          <p className="text-sm text-slate-500">
            Hệ thống bài thi được thiết kế phân cấp chi tiết theo khung tham chiếu Châu Âu (A1 - C2)
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Listening */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 group">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <Headphones className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Listening</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
              Luyện nghe chuẩn giọng bản xứ với trình phát âm thanh Audio Player thông minh, tua 10s và quản lý thời lượng.
            </p>
            <Link
              to="/tests?skill=LISTENING"
              className="text-xs font-bold text-teal-600 hover:text-teal-700 inline-flex items-center gap-1"
            >
              Xem đề Listening <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Reading */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 group">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Reading</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
              Không gian đọc chuẩn tỷ lệ 40:50:10, cuộn độc lập giữa bài đọc học thuật và câu hỏi trắc nghiệm/True-False.
            </p>
            <Link
              to="/tests?skill=READING"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Xem đề Reading <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Writing */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 group">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <PenTool className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Writing</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
              Luyện tập dạng đề Writing với giao diện làm bài thống nhất, điền đáp án và đối chiếu sau khi nộp.
            </p>
            <Link
              to="/tests?skill=WRITING"
              className="text-xs font-bold text-purple-600 hover:text-purple-700 inline-flex items-center gap-1"
            >
              Xem đề Writing <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Speaking */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 group">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <Mic className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Speaking</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
              Luyện tập các câu hỏi Speaking theo từng Part, nhập câu trả lời trực tiếp và đối chiếu đáp án mẫu.
            </p>
            <Link
              to="/tests?skill=SPEAKING"
              className="text-xs font-bold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1"
            >
              Xem đề Speaking <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED TESTS GALLERY */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Thư viện Bài thi Nổi bật</h2>
            <p className="text-sm text-slate-500">Các đề thi mới nhất được học viên luyện tập nhiều nhất</p>
          </div>
          <Link
            to="/tests"
            className="text-xs sm:text-sm font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1.5"
          >
            Xem tất cả đề thi <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredTests.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col justify-between shadow-sm hover:shadow-lg transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={t.skillType === 'LISTENING' ? 'success' : 'brand'}>
                    {t.skillType}
                  </Badge>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    {t.testLevel}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base line-clamp-2 leading-snug">
                  {t.title}
                </h3>
              </div>

              <div className="pt-4 border-t border-slate-100 mt-5 flex items-center justify-between text-xs text-slate-500">
                <span>{t.durationMinutes} phút</span>
                <Link
                  to={`/tests/${t.id}`}
                  className="font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                  Làm bài <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AI TEST GENERATOR BANNER */}
      <section className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-400/30">
            <BrainCircuit className="w-4 h-4" />
            <span>AI Test Generator</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            Tạo đề thi tức thì từ YouTube & File PDF
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            Dán đường dẫn video YouTube ưa thích hoặc tải lên tài liệu học tập PDF.
            AI sẽ tự động trích xuất nội dung, xây dựng câu hỏi trắc nghiệm và đáp án trong vài giây.
          </p>
          <div className="pt-2">
            <Link
              to="/ai-generator"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white dark:bg-white text-slate-900 dark:text-slate-900 hover:bg-slate-100 font-bold text-sm shadow-lg transition-transform active:scale-95"
            >
              <span>Thử tạo đề AI ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
