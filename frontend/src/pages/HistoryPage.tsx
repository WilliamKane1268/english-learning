import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CheckCircle2, XCircle, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { attemptApi } from '@/api/attemptApi';
import { useAuth } from '@/context/AuthContext';
import type { TestResultResponse } from '@/types/result';
import type { PageResponse } from '@/types/common';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return <span className="text-slate-400 text-sm">—</span>;
  const color = score >= 7 ? 'text-emerald-600' : score >= 5 ? 'text-amber-600' : 'text-rose-600';
  return <span className={`text-2xl font-bold ${color}`}>{score.toFixed(1)}</span>;
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'COMPLETED') return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
  if (status === 'EXPIRED') return <XCircle className="w-5 h-5 text-rose-500" />;
  return <AlertCircle className="w-5 h-5 text-amber-500" />;
}

export default function HistoryPage() {
  const { accountId } = useAuth();
  const [data, setData] = useState<PageResponse<TestResultResponse> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    setLoading(true);
    attemptApi.getMyResults(accountId, page)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [accountId, page]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Test History</h1>
      <p className="text-slate-500 mb-8">Review your past test attempts and scores.</p>

      {loading ? (
        <div className="py-20"><LoadingSpinner size="lg" /></div>
      ) : !data || data.content.length === 0 ? (
        <EmptyState
          title="No test history yet"
          description="Take a practice test to see your results here."
          action={<Link to="/tests" className="inline-flex items-center gap-2 bg-brand-600 text-white font-medium px-5 py-2 rounded-xl hover:bg-brand-700 transition-colors">Browse Tests</Link>}
        />
      ) : (
        <>
          <div className="space-y-3">
            {data.content.map(result => (
              <div key={result.resultId} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-5 hover:shadow-sm transition-shadow">
                <StatusIcon status={result.status} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate">{result.title}</h3>
                  <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(result.startedAt).toLocaleDateString()}
                    </span>
                    <span>{result.correctAnswers}/{result.totalQuestions} correct</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      result.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' :
                      result.status === 'EXPIRED' ? 'bg-rose-50 text-rose-700' :
                      'bg-amber-50 text-amber-700'
                    }`}>{result.status}</span>
                  </div>
                </div>
                <div className="text-right">
                  <ScoreBadge score={result.score} />
                  {result.status === 'COMPLETED' && (
                    <div className="mt-1">
                      <Link
                        to={`/tests/${result.testId}/results/${result.resultId}`}
                        className="text-xs text-brand-600 hover:underline"
                      >
                        View Review
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8">
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={data.first} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-slate-600">Page {data.number + 1} of {data.totalPages}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={data.last} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
