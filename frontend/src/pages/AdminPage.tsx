import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Edit2, Shield, Users, BookOpen, AlertCircle, CheckCircle2, Lock, Unlock, Sparkles } from 'lucide-react';
import { accountApi } from '@/api/accountApi';
import { testApi } from '@/api/testApi';
import { useAuth } from '@/context/AuthContext';
import type { AccountResponse } from '@/types/account';
import type { TestSummaryResponse, TestCreateRequest, SkillType, TestLevel, AccessLevel } from '@/types/test';
import type { PageResponse } from '@/types/common';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';

const SKILL_TYPES: SkillType[] = ['LISTENING', 'READING', 'SPEAKING', 'WRITING'];
const TEST_LEVELS: TestLevel[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const ACCESS_LEVELS: AccessLevel[] = ['FREE', 'VIP'];

export default function AdminPage() {
  const { account } = useAuth();
  const [activeTab, setActiveTab] = useState<'users' | 'tests'>('users');

  // Users tab state
  const [usersData, setUsersData] = useState<PageResponse<AccountResponse> | null>(null);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userPage, setUserPage] = useState(0);

  // Tests tab state
  const [testsData, setTestsData] = useState<PageResponse<TestSummaryResponse> | null>(null);
  const [testsLoading, setTestsLoading] = useState(false);
  const [testPage, setTestPage] = useState(0);

  // Create Test Modal
  const [createTestModal, setCreateTestModal] = useState(false);
  const [testTitle, setTestTitle] = useState('');
  const [testDescription, setTestDescription] = useState('');
  const [testSkill, setTestSkill] = useState<SkillType>('READING');
  const [testLevel, setTestLevel] = useState<TestLevel>('BEGINNER');
  const [testAccess, setTestAccess] = useState<AccessLevel>('FREE');
  const [testDuration, setTestDuration] = useState(30);
  const [creatingTest, setCreatingTest] = useState(false);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const data = await accountApi.getAll(userPage, 10);
      setUsersData(data);
    } catch {
      // ignore
    } finally {
      setUsersLoading(false);
    }
  }, [userPage]);

  const loadTests = useCallback(async () => {
    setTestsLoading(true);
    try {
      const data = await testApi.getAll(testPage, 10);
      setTestsData(data);
    } catch {
      // ignore
    } finally {
      setTestsLoading(false);
    }
  }, [testPage]);

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    } else {
      loadTests();
    }
  }, [activeTab, loadUsers, loadTests]);

  const handleBanToggle = async (user: AccountResponse) => {
    try {
      if (user.accountStatus === 'ACTIVE') {
        await accountApi.ban(user.id);
      } else {
        await accountApi.unban(user.id);
      }
      await loadUsers();
    } catch (err: any) {
      alert(err?.message || 'Action failed');
    }
  };

  const handleSubscriptionToggle = async (user: AccountResponse) => {
    const nextPlan = user.subscriptionPlan === 'FREE' ? 'VIP' : 'FREE';
    try {
      await accountApi.changeSubscription(user.id, {
        subscriptionPlan: nextPlan,
        subscriptionExpiresAt: nextPlan === 'VIP' ? new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString() : null,
      });
      await loadUsers();
    } catch (err: any) {
      alert(err?.message || 'Plan change failed');
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTitle.trim()) return;
    setCreatingTest(true);
    try {
      const req: TestCreateRequest = {
        title: testTitle.trim(),
        description: testDescription.trim() || undefined,
        skillType: testSkill,
        testLevel: testLevel,
        accessLevel: testAccess,
        durationMinutes: Number(testDuration),
      };
      await testApi.create(req);
      setTestTitle('');
      setTestDescription('');
      setCreateTestModal(false);
      await loadTests();
    } catch (err: any) {
      alert(err?.message || 'Failed to create test');
    } finally {
      setCreatingTest(false);
    }
  };

  const handleDeleteTest = async (id: string) => {
    if (!confirm('Are you sure you want to delete this test? All questions and results will be removed.')) return;
    try {
      await testApi.delete(id);
      await loadTests();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete test');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full uppercase tracking-wider w-max mb-2">
            <Shield className="w-3.5 h-3.5" /> Admin Control Panel
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Platform Administration</h1>
          <p className="text-slate-500 mt-1">
            Manage users, test contents, subscription tiers, and system resources.
          </p>
        </div>

        {activeTab === 'tests' && (
          <Button onClick={() => setCreateTestModal(true)}>
            <Plus className="w-4 h-4" /> Create Test
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6 gap-6">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'users'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" /> User Management
        </button>
        <button
          onClick={() => setActiveTab('tests')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'tests'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Test Catalog Management
        </button>
      </div>

      {/* Tab: Users */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          {usersLoading ? (
            <div className="py-20"><LoadingSpinner size="lg" /></div>
          ) : !usersData || usersData.content.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No registered users found.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3.5 px-4">User</th>
                      <th className="py-3.5 px-4">Email</th>
                      <th className="py-3.5 px-4">Role</th>
                      <th className="py-3.5 px-4">Plan</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersData.content.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-medium text-slate-900">{u.name}</td>
                        <td className="py-3.5 px-4">{u.email}</td>
                        <td className="py-3.5 px-4">
                          <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                            u.role === 'ADMIN' ? 'bg-purple-50 text-purple-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                            u.subscriptionPlan === 'VIP' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {u.subscriptionPlan}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                            u.accountStatus === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}>
                            {u.accountStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleSubscriptionToggle(u)}
                            className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 font-medium cursor-pointer"
                            title="Toggle VIP"
                          >
                            Set {u.subscriptionPlan === 'FREE' ? 'VIP' : 'FREE'}
                          </button>
                          {u.role !== 'ADMIN' && (
                            <button
                              onClick={() => handleBanToggle(u)}
                              className={`text-xs px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                                u.accountStatus === 'ACTIVE'
                                  ? 'border border-rose-200 text-rose-600 hover:bg-rose-50'
                                  : 'border border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                              }`}
                            >
                              {u.accountStatus === 'ACTIVE' ? 'Ban' : 'Unban'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {usersData.totalPages > 1 && (
                <div className="flex items-center justify-between p-4 border-t border-slate-100 text-xs text-slate-500">
                  <span>Page {usersData.number + 1} of {usersData.totalPages}</span>
                  <div className="space-x-2">
                    <button
                      onClick={() => setUserPage(p => Math.max(0, p - 1))}
                      disabled={usersData.first}
                      className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <button
                      onClick={() => setUserPage(p => p + 1)}
                      disabled={usersData.last}
                      className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Tab: Tests */}
      {activeTab === 'tests' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          {testsLoading ? (
            <div className="py-20"><LoadingSpinner size="lg" /></div>
          ) : !testsData || testsData.content.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No tests available.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3.5 px-4">Title</th>
                      <th className="py-3.5 px-4">Skill</th>
                      <th className="py-3.5 px-4">Level</th>
                      <th className="py-3.5 px-4">Access</th>
                      <th className="py-3.5 px-4">Duration</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {testsData.content.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-medium text-slate-900">{t.title}</td>
                        <td className="py-3.5 px-4">{t.skillType}</td>
                        <td className="py-3.5 px-4">{t.testLevel}</td>
                        <td className="py-3.5 px-4">
                          <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                            t.accessLevel === 'VIP' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {t.accessLevel}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">{t.durationMinutes} min</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleDeleteTest(t.id)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Delete test"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {testsData.totalPages > 1 && (
                <div className="flex items-center justify-between p-4 border-t border-slate-100 text-xs text-slate-500">
                  <span>Page {testsData.number + 1} of {testsData.totalPages}</span>
                  <div className="space-x-2">
                    <button
                      onClick={() => setTestPage(p => Math.max(0, p - 1))}
                      disabled={testsData.first}
                      className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <button
                      onClick={() => setTestPage(p => p + 1)}
                      disabled={testsData.last}
                      className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Create Test Modal */}
      <Modal
        isOpen={createTestModal}
        onClose={() => setCreateTestModal(false)}
        title="Create Practice Test"
        size="lg"
      >
        <form onSubmit={handleCreateTest} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Test Title *</label>
            <input
              type="text"
              value={testTitle}
              onChange={e => setTestTitle(e.target.value)}
              placeholder="e.g. IELTS Academic Reading Practice 1"
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
              value={testDescription}
              onChange={e => setTestDescription(e.target.value)}
              placeholder="Brief description of the test and what it covers..."
              rows={3}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Skill *</label>
              <select
                value={testSkill}
                onChange={e => setTestSkill(e.target.value as SkillType)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {SKILL_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty Level *</label>
              <select
                value={testLevel}
                onChange={e => setTestLevel(e.target.value as TestLevel)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {TEST_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Access Level *</label>
              <select
                value={testAccess}
                onChange={e => setTestAccess(e.target.value as AccessLevel)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {ACCESS_LEVELS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duration (Minutes) *</label>
              <input
                type="number"
                min={5}
                max={180}
                value={testDuration}
                onChange={e => setTestDuration(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCreateTestModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={creatingTest}>
              Save Test
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
