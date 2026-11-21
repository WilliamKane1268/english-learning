import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Shield, Sparkles, Calendar, Save } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { accountApi } from '@/api/accountApi';
import Button from '@/components/common/Button';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(20, 'Name must not exceed 20 characters'),
});
type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { account, accountId, refreshAccount } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: account?.name ?? '' },
  });

  useEffect(() => {
    if (account) reset({ name: account.name });
  }, [account, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    setSaving(true);
    setSaveSuccess(false);
    setSaveError(null);
    try {
      await accountApi.update(accountId, data);
      await refreshAccount();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setSaveError(err?.message ?? 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (!account) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Profile</h1>

      {/* Account Info Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold text-2xl">
            {account.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{account.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                account.role === 'ADMIN' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'
              }`}>{account.role}</span>
              {account.subscriptionPlan === 'VIP' && (
                <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                  <Sparkles className="w-3 h-3" /> VIP
                </span>
              )}
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                account.accountStatus === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}>{account.accountStatus}</span>
            </div>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3 text-slate-600">
            <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
            {account.email}
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
            Member since {new Date(account.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          {account.subscriptionExpiresAt && (
            <div className="flex items-center gap-3 text-slate-600">
              <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
              VIP expires {new Date(account.subscriptionExpiresAt).toLocaleDateString()}
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-900 mb-4">Edit Profile</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Display Name</label>
            <input
              {...register('name')}
              type="text"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="Your name"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
          </div>

          {saveSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm">
              Profile updated successfully!
            </div>
          )}
          {saveError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm">
              {saveError}
            </div>
          )}

          <Button type="submit" isLoading={saving}>
            <Save className="w-4 h-4" />
            Save Changes
          </Button>
        </form>
      </div>

      {/* Account ID (for development transparency) */}
      <div className="mt-6 p-4 bg-slate-100 rounded-xl text-xs text-slate-500 font-mono break-all">
        Account ID: {account.id}
      </div>
    </div>
  );
}
