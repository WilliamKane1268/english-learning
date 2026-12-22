import { Outlet, NavLink, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  TestTube2,
  BookMarked,
  Clock,
  User,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Sparkles,
  ChevronRight,
  BrainCircuit,
  Home,
  LogIn,
  Lock,
} from 'lucide-react';
import { useState } from 'react';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function MainLayout() {
  const { account, isAuthenticated, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navLinks = [
    { to: '/', label: 'Trang chủ', icon: Home, end: true, locked: false },
    ...(isAuthenticated ? [{ to: '/dashboard', label: 'Bảng tiến độ', icon: LayoutDashboard, locked: false }] : []),
    { to: '/tests', label: 'Bài kiểm tra', icon: TestTube2, locked: false },
    { to: '/ai-generator', label: 'AI Test Generator', icon: BrainCircuit, locked: !isAuthenticated },
    ...(isAuthenticated
      ? [
          { to: '/vocabulary', label: 'Từ vựng (SRS)', icon: BookMarked, locked: false },
          { to: '/history', label: 'Lịch sử làm bài', icon: Clock, locked: false },
          { to: '/profile', label: 'Hồ sơ cá nhân', icon: User, locked: false },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans antialiased transition-colors">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar for Desktop & Mobile drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-black text-lg text-slate-900 tracking-tight block leading-tight">
                EnglishMaster
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                Online Academy
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card or Guest Card in Sidebar */}
        {isAuthenticated && account ? (
          <div className="p-4 mx-3 my-3 bg-gradient-to-br from-slate-50 to-indigo-50/50 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-black text-base flex items-center justify-center shadow-xs shrink-0">
                {account?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 truncate">{account?.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      account?.subscriptionPlan === 'VIP'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {account?.subscriptionPlan === 'VIP' ? '★ VIP' : 'FREE'}
                  </span>
                  {account?.role === 'ADMIN' && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-700 border border-purple-200">
                      ADMIN
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 mx-3 my-3 bg-slate-50 rounded-2xl border border-slate-200/70 text-center">
            <p className="text-xs text-slate-600 font-medium mb-2.5">Đăng nhập để theo dõi lộ trình và lưu bài thi</p>
            <Link
              to="/login"
              className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Đăng nhập ngay</span>
            </Link>
          </div>
        )}

        {/* Nav Links */}
        <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto pt-2">
          {navLinks.map(({ to, label, icon: Icon, end, locked }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'
                    }`}
                  />
                  <span className="flex-1">{label}</span>
                  {locked && (
                    <span title="Đăng nhập để sử dụng">
                      <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-4 h-4 text-indigo-200" />}
                </>
              )}
            </NavLink>
          ))}

          {/* Admin link if user is admin */}
          {account?.role === 'ADMIN' && (
            <div className="pt-4 mt-4 border-t border-slate-100">
              <span className="px-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Hệ thống Quản trị
              </span>
              <NavLink
                to="/admin"
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                    isActive
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                      : 'text-purple-700 bg-purple-50 hover:bg-purple-100/80 border border-purple-200/60'
                  }`
                }
              >
                <ShieldCheck className="w-5 h-5 text-purple-500" />
                <span>Trang Quản Trị (Admin)</span>
              </NavLink>
            </div>
          )}
        </nav>

        {/* Bottom sign out */}
        {isAuthenticated && (
          <div className="p-4 border-t border-slate-100">
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main content wrapper */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            {isAuthenticated && account ? (
              <div className="flex items-center gap-3">
                <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hidden sm:inline">
                  {account.name}
                </span>
                <Link
                  to="/profile"
                  className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-bold text-sm flex items-center justify-center shadow-xs"
                >
                  {account.name.charAt(0).toUpperCase()}
                </Link>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
              >
                Đăng nhập
              </Link>
            )}
          </div>
        </header>

        {/* Dynamic page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        {/* Global Footer */}
        <footer className="border-t border-slate-200/80 bg-white py-6 px-4 sm:px-8 text-center text-xs text-slate-400">
          <p>© {new Date().getFullYear()} EnglishMaster Academy. Bản quyền thuộc về nền tảng luyện thi tiếng Anh trực tuyến.</p>
        </footer>
      </div>
    </div>
  );
}
