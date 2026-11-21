import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Folder, BookOpen, Clock, Trash2, Edit2, Play, Sparkles, AlertCircle } from 'lucide-react';
import { vocabularyApi } from '@/api/vocabularyApi';
import { useAuth } from '@/context/AuthContext';
import type { FolderResponse, VocabularyStatisticsResponse } from '@/types/vocabulary';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';

export default function VocabularyPage() {
  const { accountId } = useAuth();
  const [folders, setFolders] = useState<FolderResponse[]>([]);
  const [stats, setStats] = useState<VocabularyStatisticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create folder modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [creating, setCreating] = useState(false);

  // Edit folder modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editFolderId, setEditFolderId] = useState<string | null>(null);
  const [editFolderName, setEditFolderName] = useState('');
  const [editing, setEditing] = useState(false);

  // Delete state
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!accountId) return;
    setLoading(true);
    setError(null);
    try {
      const [foldersData, statsData] = await Promise.all([
        vocabularyApi.getFolders(accountId),
        vocabularyApi.getStatistics(accountId).catch(() => null),
      ]);
      setFolders(foldersData);
      setStats(statsData);
    } catch {
      setError('Failed to load vocabulary folders.');
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim() || !accountId) return;
    setCreating(true);
    try {
      await vocabularyApi.createFolder(accountId, { folderName: newFolderName.trim() });
      setNewFolderName('');
      setCreateModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert(err?.message || 'Failed to create folder');
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFolderId || !editFolderName.trim() || !accountId) return;
    setEditing(true);
    try {
      await vocabularyApi.updateFolder(accountId, editFolderId, { folderName: editFolderName.trim() });
      setEditModalOpen(false);
      setEditFolderId(null);
      await loadData();
    } catch (err: any) {
      alert(err?.message || 'Failed to update folder');
    } finally {
      setEditing(false);
    }
  };

  const handleDeleteFolder = async (folderId: string) => {
    if (!confirm('Are you sure you want to delete this folder and all its flashcards?')) return;
    if (!accountId) return;
    setDeletingId(folderId);
    try {
      await vocabularyApi.deleteFolder(accountId, folderId);
      await loadData();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete folder');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Vocabulary Decks</h1>
          <p className="text-slate-500 mt-1">
            Build your vocabulary using Spaced Repetition (SRS) flashcards.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/vocabulary/study"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white font-medium px-4 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-xs"
          >
            <Play className="w-4 h-4 fill-white" />
            Study Due Cards
            {stats && stats.dueFlashCards > 0 && (
              <span className="bg-amber-400 text-amber-950 text-xs font-bold px-2 py-0.5 rounded-full ml-1">
                {stats.dueFlashCards}
              </span>
            )}
          </Link>
          <Button onClick={() => setCreateModalOpen(true)} variant="secondary">
            <Plus className="w-4 h-4" /> New Folder
          </Button>
        </div>
      </div>

      {/* Statistics Row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Folders</div>
            <div className="text-2xl font-bold text-slate-900">{stats.totalFolders}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Cards</div>
            <div className="text-2xl font-bold text-indigo-600">{stats.totalFlashCards}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Due for Review</div>
            <div className="text-2xl font-bold text-amber-500">{stats.dueFlashCards}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Mastered</div>
            <div className="text-2xl font-bold text-emerald-600">{stats.reviewdFlashCards}</div>
          </div>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="py-20"><LoadingSpinner size="lg" /></div>
      ) : error ? (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-center">
          <AlertCircle className="w-6 h-6 mx-auto mb-2" />
          {error}
        </div>
      ) : folders.length === 0 ? (
        <EmptyState
          title="No vocabulary folders yet"
          description="Create your first folder to organize words, idioms, and phrases."
          icon={<Folder className="w-12 h-12 text-indigo-200" />}
          action={
            <Button onClick={() => setCreateModalOpen(true)}>
              <Plus className="w-4 h-4" /> Create First Folder
            </Button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {folders.map(folder => (
            <div
              key={folder.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => {
                        setEditFolderId(folder.id);
                        setEditFolderName(folder.folderName);
                        setEditModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      title="Rename folder"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteFolder(folder.id)}
                      disabled={deletingId === folder.id}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer disabled:opacity-50"
                      title="Delete folder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <Link to={`/vocabulary/folders/${folder.id}`}>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1 mb-1">
                    {folder.folderName}
                  </h3>
                </Link>
                <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
                  <span>{folder.totalFlashCards} cards</span>
                  <span>•</span>
                  <span>Created {new Date(folder.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to={`/vocabulary/folders/${folder.id}`}
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Manage Words →
                </Link>
                <Link
                  to={`/vocabulary/study?folderId=${folder.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors"
                >
                  <Play className="w-3 h-3" /> Practice
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Folder Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Vocabulary Folder"
      >
        <form onSubmit={handleCreateFolder} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Folder Name
            </label>
            <input
              type="text"
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              placeholder="e.g., IELTS Academic Vocabulary, Daily Phrasal Verbs"
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={creating}>
              Create Folder
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Folder Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Rename Vocabulary Folder"
      >
        <form onSubmit={handleUpdateFolder} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Folder Name
            </label>
            <input
              type="text"
              value={editFolderName}
              onChange={e => setEditFolderName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={editing}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
