import { useState, useEffect, useCallback } from 'react';
import { accountApi } from '@/api/accountApi';
import type { AccountResponse, SubscriptionPlan } from '@/types/account';
import {
  Search,
  Ban,
  CheckCircle,
  Eye,
  Crown,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import ConfirmationModal from '@/components/common/ConfirmationModal';

export default function AdminAccountsPage() {
  const [accounts, setAccounts] = useState<AccountResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchEmail, setSearchEmail] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  // Selected account for view modal
  const [selectedAccount, setSelectedAccount] = useState<AccountResponse | null>(null);

  // Ban / Unban confirmation
  const [banTarget, setBanTarget] = useState<AccountResponse | null>(null);
  const [unbanTarget, setUnbanTarget] = useState<AccountResponse | null>(null);
  const [subscribingTarget, setSubscribingTarget] = useState<AccountResponse | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>('VIP');
  const [vipDays, setVipDays] = useState<number>(30);
  const [actionLoading, setActionLoading] = useState(false);

  const loadAccounts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await accountApi.getAllAccounts(currentPage, pageSize);
      setAccounts(res.content || []);
      setTotalPages(res.totalPages || 0);
      setTotalElements(res.totalElements || 0);
    } catch (err) {
      console.error('Failed to load accounts list:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const handleSearchEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchEmail.trim()) {
      loadAccounts();
      return;
    }

    try {
      setLoading(true);
      const acc = await accountApi.getAccountByEmail(searchEmail.trim());
      setAccounts([acc]);
      setTotalPages(1);
      setTotalElements(1);
    } catch (err) {
      console.error('Search by email failed:', err);
      alert('Không tìm thấy tài khoản với email này.');
      loadAccounts();
    } finally {
      setLoading(false);
    }
  };

  const handleBanAccount = async () => {
    if (!banTarget) return;

    try {
      setActionLoading(true);
      await accountApi.banAccount(banTarget.id);
      setBanTarget(null);
      loadAccounts();
    } catch (err) {
      console.error('Ban account failed:', err);
      alert('Không thể khóa tài khoản.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnbanAccount = async () => {
    if (!unbanTarget) return;

    try {
      setActionLoading(true);
      await accountApi.unbanAccount(unbanTarget.id);
      setUnbanTarget(null);
      loadAccounts();
    } catch (err) {
      console.error('Unban account failed:', err);
      alert('Không thể mở khóa tài khoản.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangeSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscribingTarget) return;

    const parsedDays = Math.floor(Number(vipDays));
    if (selectedPlan === 'VIP' && (!Number.isFinite(parsedDays) || parsedDays < 1)) {
      alert('Vui lòng nhập số ngày hợp lệ (>= 1).');
      return;
    }

    try {
      setActionLoading(true);
      let expireDate: string | null = null;
      if (selectedPlan === 'VIP') {
        const target = new Date(Date.now() + parsedDays * 24 * 60 * 60 * 1000);
        const pad = (n: number) => String(n).padStart(2, '0');
        expireDate = `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}T${pad(target.getHours())}:${pad(target.getMinutes())}:${pad(target.getSeconds())}`;
      }

      await accountApi.changeSubscriptionPlan(subscribingTarget.id, {
        subscriptionPlan: selectedPlan,
        subscriptionExpiresAt: expireDate,
      });

      setSubscribingTarget(null);
      loadAccounts();
    } catch (err) {
      console.error('Change subscription failed:', err);
      alert('Không thể đổi gói đăng ký.');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleDateString('vi-VN');
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Quản lý Tài khoản Người dùng</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Tra cứu, phân quyền, kiểm tra trạng thái khóa (Ban/Unban) và nâng cấp VIP cho người dùng.
        </p>
      </div>

      {/* Search Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <form onSubmit={handleSearchEmail} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="email"
              placeholder="Tìm kiếm chính xác theo email người dùng..."
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-purple-500 text-sm font-medium"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
          >
            Tìm kiếm
          </button>
          {searchEmail && (
            <button
              type="button"
              onClick={() => {
                setSearchEmail('');
                loadAccounts();
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Đặt lại
            </button>
          )}
        </form>
      </div>

      {/* Accounts Table */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Đang tải danh sách tài khoản...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>
              Tổng số tài khoản: <strong className="text-slate-900 dark:text-white">{totalElements}</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm text-slate-700 dark:text-slate-300">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-4 px-6">Tài khoản</th>
                  <th className="py-4 px-6">Vai trò</th>
                  <th className="py-4 px-6">Gói Hội Viên</th>
                  <th className="py-4 px-6">Trạng thái</th>
                  <th className="py-4 px-6">Ngày tham gia</th>
                  <th className="py-4 px-6 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/60 font-medium">
                {accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-500/30 flex items-center justify-center font-bold text-sm shrink-0">
                          {acc.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white block">{acc.name}</span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">{acc.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${
                          acc.role === 'ADMIN'
                            ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {acc.role}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => {
                          setSubscribingTarget(acc);
                          setSelectedPlan(acc.subscriptionPlan);
                          setVipDays(30);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 cursor-pointer"
                        title="Đổi gói VIP"
                      >
                        {acc.subscriptionPlan === 'VIP' ? (
                          <>
                            <Crown className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                            <span className="text-amber-700 dark:text-amber-300">VIP</span>
                          </>
                        ) : (
                          <span className="text-slate-600 dark:text-slate-400">FREE</span>
                        )}
                      </button>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          acc.accountStatus === 'ACTIVE'
                            ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                            : 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
                        }`}
                      >
                        {acc.accountStatus}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-400">{formatDate(acc.createdAt)}</td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedAccount(acc)}
                          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Xem chi tiết"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {acc.accountStatus === 'ACTIVE' ? (
                          <button
                            type="button"
                            onClick={() => setBanTarget(acc)}
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            title="Khóa tài khoản (Ban)"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setUnbanTarget(acc)}
                            className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                            title="Mở khóa tài khoản (Unban)"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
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

      {/* Account Detail Modal */}
      <Modal
        isOpen={!!selectedAccount}
        onClose={() => setSelectedAccount(null)}
        title="Thông tin chi tiết Tài khoản"
      >
        {selectedAccount && (
          <div className="space-y-4 text-sm text-slate-700">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-purple-600 text-white font-black text-xl flex items-center justify-center shrink-0">
                {selectedAccount.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">{selectedAccount.name}</h4>
                <p className="text-xs text-slate-500">{selectedAccount.email}</p>
                <span className="text-[10px] text-slate-400 font-mono block mt-1">ID: {selectedAccount.id}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block mb-0.5">Vai trò (Role)</span>
                <span className="font-bold text-slate-800">{selectedAccount.role}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block mb-0.5">Trạng thái</span>
                <span className="font-bold text-slate-800">{selectedAccount.accountStatus}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block mb-0.5">Gói Subscription</span>
                <span className="font-bold text-slate-800">{selectedAccount.subscriptionPlan}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block mb-0.5">Hạn VIP</span>
                <span className="font-bold text-slate-800">{formatDate(selectedAccount.subscriptionExpiresAt)}</span>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button variant="outline" onClick={() => setSelectedAccount(null)}>
                Đóng
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Change Subscription Plan Modal */}
      <Modal
        isOpen={!!subscribingTarget}
        onClose={() => setSubscribingTarget(null)}
        title="Cập nhật Gói Hội Viên (Subscription)"
      >
        {subscribingTarget && (
          <form onSubmit={handleChangeSubscription} className="space-y-4">
            <p className="text-sm text-slate-600">
              Cập nhật gói quyền lợi cho người dùng <strong className="text-slate-900">{subscribingTarget.name}</strong> ({subscribingTarget.email}).
            </p>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Chọn gói cước
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPlan('FREE')}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                    selectedPlan === 'FREE'
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 font-bold'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <span className="block text-sm">Gói Miễn Phí (FREE)</span>
                  <span className="text-[11px] text-slate-400 font-normal">Tiêu chuẩn</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPlan('VIP')}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                    selectedPlan === 'VIP'
                      ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 font-bold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="block text-sm">Gói VIP (Tùy chọn số ngày)</span>
                  <span className="text-[11px] text-slate-400 font-normal">Mở toàn bộ đề</span>
                </button>
              </div>
            </div>

            {selectedPlan === 'VIP' && (
              <div className="space-y-2.5 p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Số ngày sử dụng gói VIP *
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={3650}
                    required
                    value={vipDays}
                    onChange={(e) => setVipDays(parseInt(e.target.value, 10) || 1)}
                    className="w-32 px-3.5 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-bold focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                  />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    ngày (hết hạn:{' '}
                    <strong className="text-slate-900 dark:text-white">
                      {new Date(Date.now() + Math.max(1, vipDays) * 24 * 60 * 60 * 1000).toLocaleDateString('vi-VN')}
                    </strong>
                    )
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {[7, 30, 90, 180, 365].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setVipDays(preset)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        vipDays === preset
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                      }`}
                    >
                      {preset} ngày
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="outline" onClick={() => setSubscribingTarget(null)} disabled={actionLoading}>
                Hủy
              </Button>
              <Button variant="primary" type="submit" isLoading={actionLoading}>
                Lưu gói cước
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Ban Confirm */}
      <ConfirmationModal
        isOpen={!!banTarget}
        onClose={() => setBanTarget(null)}
        onConfirm={handleBanAccount}
        isLoading={actionLoading}
        title="Khóa tài khoản người dùng"
        message={`Bạn có chắc muốn KHÓA tài khoản của "${banTarget?.name}" (${banTarget?.email})? Người dùng sẽ không thể đăng nhập hoặc làm bài thi.`}
        confirmText="Xác nhận Khóa"
        type="danger"
      />

      {/* Unban Confirm */}
      <ConfirmationModal
        isOpen={!!unbanTarget}
        onClose={() => setUnbanTarget(null)}
        onConfirm={handleUnbanAccount}
        isLoading={actionLoading}
        title="Mở khóa tài khoản"
        message={`Mở khóa tài khoản cho "${unbanTarget?.name}" (${unbanTarget?.email}) để tiếp tục truy cập hệ thống?`}
        confirmText="Mở khóa ngay"
        type="info"
      />
    </div>
  );
}
