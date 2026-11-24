import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { accountApi } from '@/api/accountApi';
import { testApi } from '@/api/testApi';
import type { AccountResponse } from '@/types/account';
import type { TestSummaryResponse } from '@/types/test';
import {
  Users,
  TestTube2,
  ShieldCheck,
  UserX,
  ArrowRight,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';

export default function AdminDashboardPage() {
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState<AccountResponse[]>([]);
  const [totalAccounts, setTotalAccounts] = useState(0);
  const [tests, setTests] = useState<TestSummaryResponse[]>([]);
  const [totalTests, setTotalTests] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadStats() {
      try {
        setLoading(true);
        const [accRes, testsRes] = await Promise.all([
          accountApi.getAllAccounts(0, 10),
          testApi.getAllTests(0, 5),
        ]);

        if (isMounted) {
          setAccounts(accRes.content || []);
          setTotalAccounts(accRes.totalElements || 0);
          setTests(testsRes.content || []);
          setTotalTests(testsRes.totalElements || 0);
        }
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadStats();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-sm font-semibold text-slate-400">Đang tải số liệu hệ thống quản trị...</p>
      </div>
    );
  }

  const activeAccountsCount = accounts.filter((a) => a.accountStatus === 'ACTIVE').length;
  const bannedAccountsCount = accounts.filter((a) => a.accountStatus === 'BANNED').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Tổng quan hệ thống</h1>
        <p className="mt-1 text-sm text-slate-400">
          Theo dõi trạng thái tài khoản người dùng, đề thi và các thông số hoạt động chính.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-lg flex items-center gap-4">
          <div className="w-13 h-13 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng tài khoản</span>
            <p className="text-2xl font-black text-white mt-0.5">{totalAccounts}</p>
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-lg flex items-center gap-4">
          <div className="w-13 h-13 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Đang hoạt động</span>
            <p className="text-2xl font-black text-white mt-0.5">{activeAccountsCount}</p>
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-lg flex items-center gap-4">
          <div className="w-13 h-13 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/20">
            <UserX className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tài khoản bị khóa</span>
            <p className="text-2xl font-black text-rose-400 mt-0.5">{bannedAccountsCount}</p>
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-lg flex items-center gap-4">
          <div className="w-13 h-13 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/20">
            <TestTube2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng bài kiểm tra</span>
            <p className="text-2xl font-black text-white mt-0.5">{totalTests}</p>
          </div>
        </div>
      </div>

      {/* Two columns: Accounts preview & Tests preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent accounts */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">Tài khoản mới nhất</h2>
              <p className="text-xs text-slate-400 mt-0.5">Danh sách các thành viên đăng ký gần đây</p>
            </div>
            <button
              onClick={() => navigate('/admin/accounts')}
              className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 cursor-pointer"
            >
              Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {accounts.slice(0, 5).map((acc) => (
              <div
                key={acc.id}
                onClick={() => navigate('/admin/accounts')}
                className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-600/30 text-purple-300 flex items-center justify-center font-bold text-sm">
                    {acc.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white leading-tight">{acc.name}</h4>
                    <span className="text-xs text-slate-400">{acc.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      acc.accountStatus === 'ACTIVE'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {acc.accountStatus}
                  </span>
                  {acc.subscriptionPlan === 'VIP' && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      VIP
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent tests */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">Bài thi hệ thống</h2>
              <p className="text-xs text-slate-400 mt-0.5">Quản lý nội dung và các câu hỏi trong đề</p>
            </div>
            <button
              onClick={() => navigate('/admin/tests')}
              className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 cursor-pointer"
            >
              Quản lý đề thi <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {tests.map((t) => (
              <div
                key={t.id}
                onClick={() => navigate('/admin/tests')}
                className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <div>
                  <h4 className="text-sm font-bold text-white leading-tight">{t.title}</h4>
                  <span className="text-xs text-slate-400">
                    {t.skillType} • {t.durationMinutes} phút • {t.testLevel}
                  </span>
                </div>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    t.accessLevel === 'VIP'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {t.accessLevel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
