import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { accountApi } from '@/api/accountApi';
import {
  User,
  Mail,
  Shield,
  Calendar,
  Save,
  CheckCircle2,
  AlertCircle,
  Crown,
} from 'lucide-react';
import Button from '@/components/common/Button';

export default function ProfilePage() {
  const { account, accountId, refreshAccount } = useAuth();

  const [name, setName] = useState(account?.name || '');
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId || !name.trim()) return;

    try {
      setIsSaving(true);
      setSuccessMsg(null);
      setErrorMsg(null);
      await accountApi.updateAccount(accountId, { name: name.trim() });
      await refreshAccount();
      setSuccessMsg('Cập nhật hồ sơ tài khoản thành công!');
    } catch (err: unknown) {
      console.error('Failed to update account:', err);
      const apiErr = err as { message?: string };
      setErrorMsg(apiErr?.message || 'Cập nhật tài khoản thất bại. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return 'Không thời hạn';
    try {
      return new Date(dateStr).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Hồ sơ tài khoản</h1>
        <p className="mt-1 text-sm text-slate-500">
          Xem thông tin cá nhân, gói hội viên và cài đặt tài khoản.
        </p>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Profile Overview Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center gap-6">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-black text-4xl flex items-center justify-center shadow-lg shadow-indigo-600/20 shrink-0">
          {account?.name?.charAt(0).toUpperCase() || 'U'}
        </div>

        <div className="text-center sm:text-left flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
            <h2 className="text-xl font-bold text-slate-900 truncate">{account?.name}</h2>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                account?.subscriptionPlan === 'VIP'
                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {account?.subscriptionPlan === 'VIP' ? '★ VIP MEMBER' : 'FREE TIER'}
            </span>
          </div>

          <p className="text-sm text-slate-500 mb-3">{account?.email}</p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-slate-400" /> Vai trò: {account?.role}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" /> Tham gia: {formatDate(account?.createdAt)}
            </span>
          </div>
        </div>
      </div>

      {/* Edit Personal Info Form */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Chỉnh sửa thông tin</h3>

        <form onSubmit={handleUpdateProfile} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Họ và tên hiển thị *
              </label>
              <div className="relative">
                <User className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 text-sm font-semibold text-slate-800"
                />
              </div>
              <p className="mt-1 text-xs text-slate-400">Tối đa 20 ký tự theo quy định hệ thống.</p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Địa chỉ Email
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  disabled
                  value={account?.email || ''}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm font-medium cursor-not-allowed"
                />
              </div>
              <p className="mt-1 text-xs text-slate-400">Email liên kết với tài khoản Google không thể thay đổi.</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <Button variant="primary" type="submit" isLoading={isSaving}>
              <Save className="w-4 h-4 mr-2" /> Lưu thông tin
            </Button>
          </div>
        </form>
      </div>

      {/* Subscription Tier Details Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Gói Hội Viên (Subscription)</h3>
            <p className="text-xs text-slate-500 mt-0.5">Trạng thái quyền lợi tài khoản của bạn</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">Gói hiện tại</span>
            <h4 className="text-xl font-black text-slate-900 mt-0.5">
              {account?.subscriptionPlan === 'VIP' ? 'Gói Cao Cấp (VIP Plan)' : 'Gói Miễn Phí (Standard Free)'}
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              {account?.subscriptionPlan === 'VIP'
                ? `Thời hạn đến: ${formatDate(account.subscriptionExpiresAt)}`
                : 'Mở khóa toàn bộ bài kiểm tra nâng cao, đề thi VIP và không giới hạn lưu từ vựng.'}
            </p>
          </div>

          {account?.subscriptionPlan !== 'VIP' && (
            <div className="shrink-0">
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200">
                Liên hệ Quản trị viên để nâng cấp VIP
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
