import { useEffect, useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Sparkles, CheckCircle2, BookOpen, Trophy, Compass, ArrowRight, ShieldBan, AlertCircle, X } from 'lucide-react';

export default function LoginPage() {
  const { isAuthenticated, loginWithGoogle, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [authError, setAuthError] = useState<'banned' | 'failed' | null>(null);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  useEffect(() => {
    const errorParam = (searchParams.get('error') || '').toLowerCase();
    if (!errorParam) return;
    if (errorParam.includes('banned') || errorParam.includes('locked')) {
      setAuthError('banned');
    } else {
      setAuthError('failed');
    }
  }, [searchParams]);

  const clearAuthError = () => {
    setAuthError(null);
    const next = new URLSearchParams(searchParams);
    next.delete('error');
    next.delete('message');
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  return (
    <div className="min-h-screen w-full flex bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Left Column: Brand Hero & Value Proposition */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 border-r border-slate-800">
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

        {/* Top Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-2xl font-black tracking-tight text-white">EnglishMaster</span>
            <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              PRO LMS
            </span>
          </div>
        </div>

        {/* Center Marketing Content */}
        <div className="relative z-10 my-auto py-12 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-6">
            <Compass className="w-4 h-4" /> Phương pháp học chuẩn quốc tế Duolingo & Quizlet
          </div>
          <h1 className="text-4xl xl:text-5xl font-black text-white leading-tight tracking-tight">
            Chinh phục tiếng Anh theo cách <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-300 to-pink-400">thông minh & chuẩn khoa học</span>.
          </h1>
          <p className="mt-6 text-slate-300 text-base leading-relaxed">
            Hệ thống bài thi chuẩn hóa nghe - đọc kèm phòng luyện đề tương tác cao, phương pháp Spaced Repetition (SRS) giúp ghi nhớ từ vựng vĩnh viễn và theo dõi lộ trình chi tiết.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span>Luyện thi tương tác: bấm giờ, lưu câu trả lời nháp, phân tích kết quả</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                <BookOpen className="w-4 h-4" />
              </div>
              <span>Học Flashcard thông minh theo thuật toán Spaced Repetition (SRS)</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                <Trophy className="w-4 h-4" />
              </div>
              <span>Thống kê tiến độ trực quan, bảng xếp hạng và theo dõi điểm thi</span>
            </div>
          </div>
        </div>

        {/* Bottom footer credit */}
        <div className="relative z-10 text-xs text-slate-400">
          © 2026 EnglishMaster Platform. Powered by Google DeepMind Agentic Systems.
        </div>
      </div>

      {/* Right Column: Sign In Action */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 sm:p-12 lg:p-16 bg-slate-900 relative">
        <div className="w-full max-w-md">
          {/* Mobile Logo View */}
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">EnglishMaster</span>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-md">
            <div className="text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Chào mừng bạn!</h2>
              <p className="mt-2 text-sm text-slate-400">
                Đăng nhập nhanh chóng và bảo mật chỉ bằng 1 cú nhấp chuột với tài khoản Google.
              </p>
            </div>

            {authError === 'banned' && (
              <div className="mt-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-left relative">
                <button
                  type="button"
                  onClick={clearAuthError}
                  aria-label="Đóng thông báo"
                  className="absolute top-3 right-3 p-1 rounded-lg text-rose-300 hover:text-white hover:bg-rose-500/20 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-start gap-3 pr-6">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
                    <ShieldBan className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-rose-200">Tài khoản đã bị khóa</h3>
                    <p className="mt-1 text-xs text-rose-100/80 leading-relaxed">
                      Tài khoản Google này hiện đang bị tạm khóa bởi quản trị viên nên không thể đăng nhập vào hệ thống. Vui lòng liên hệ bộ phận hỗ trợ hoặc đăng nhập bằng tài khoản khác.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {authError === 'failed' && (
              <div className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-left relative">
                <button
                  type="button"
                  onClick={clearAuthError}
                  aria-label="Đóng thông báo"
                  className="absolute top-3 right-3 p-1 rounded-lg text-amber-300 hover:text-white hover:bg-amber-500/20 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-start gap-3 pr-6">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-200">Đăng nhập không thành công</h3>
                    <p className="mt-1 text-xs text-amber-100/80 leading-relaxed">
                      Không thể xác thực với Google hoặc phiên đăng nhập đã bị hủy. Vui lòng thử lại sau ít phút.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 space-y-4">
              <button
                type="button"
                onClick={loginWithGoogle}
                disabled={isLoading}
                className="w-full relative flex items-center justify-center gap-3.5 py-3.5 px-6 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm shadow-xl hover:shadow-2xl transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 cursor-pointer"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Tiếp tục với Google</span>
                <ArrowRight className="w-4 h-4 ml-auto text-slate-400" />
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-700/60 text-center">
              <p className="text-xs text-slate-400 leading-relaxed">
                Bằng việc tiếp tục, bạn đồng ý với Điều khoản sử dụng và Chính sách quyền riêng tư của nền tảng học trực tuyến EnglishMaster.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
