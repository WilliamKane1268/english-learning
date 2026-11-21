import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Clock, BarChart2, Lock, ArrowLeft, PlayCircle, FileText } from 'lucide-react';
import { testApi } from '@/api/testApi';
import { testAttemptApi } from '@/api/testAttemptApi';
import type { TestResponse } from '@/types/test';
import { useAuth } from '@/context/AuthContext';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Button from '@/components/common/Button';

export default function TestDetailPage() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const { accountId, account } = useAuth();
  const [testDetail, setTestDetail] = useState<TestResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStartingAttempt, setIsStartingAttempt] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!testId) return;
    testApi.getTestById(testId)
      .then(setTestDetail)
      .catch(() => setErrorMessage('Test could not be found or has been removed.'))
      .finally(() => setIsLoading(false));
  }, [testId]);

  const handleStartTestAttempt = async () => {
    if (!testId || !accountId) return;
    setIsStartingAttempt(true);
    setErrorMessage(null);
    try {
      const attemptResponse = await testAttemptApi.startTestAttempt(testId, accountId);
      navigate(`/tests/${testId}/exam/${attemptResponse.resultId}`);
    } catch (error: any) {
      setErrorMessage(error?.message ?? 'Failed to initialize test attempt. Please try again.');
      setIsStartingAttempt(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!testDetail) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-rose-600 text-lg font-medium mb-4">{errorMessage ?? 'Test not found.'}</p>
        <Link to="/tests" className="text-indigo-600 font-semibold hover:underline">
          ← Back to Practice Tests
        </Link>
      </div>
    );
  }

  const isVipOnly = testDetail.accessLevel === 'VIP';
  const hasAccessPermission = !isVipOnly || account?.subscriptionPlan === 'VIP';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/tests"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 mb-6 font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Practice Tests
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-blue-700 p-8 sm:p-10 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-200">
                {testDetail.skillType} Assessment
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-2 leading-tight">
                {testDetail.title}
              </h1>
            </div>
            {isVipOnly && (
              <span className="flex items-center gap-1.5 bg-amber-400 text-amber-950 text-xs font-extrabold px-3 py-1 rounded-full shadow-xs">
                <Lock className="w-3.5 h-3.5" /> VIP ONLY
              </span>
            )}
          </div>
        </div>

        {/* Test Overview Details */}
        <div className="p-8 sm:p-10">
          {testDetail.description && (
            <div className="mb-8">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">About This Test</h2>
              <p className="text-slate-700 leading-relaxed font-medium">{testDetail.description}</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-50 rounded-2xl p-4 text-center border border-slate-100">
              <Clock className="w-5 h-5 text-indigo-600 mx-auto mb-1.5" />
              <div className="font-bold text-slate-900 text-lg">{testDetail.durationMinutes} min</div>
              <div className="text-xs text-slate-500 font-medium">Time Limit</div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 text-center border border-slate-100">
              <BarChart2 className="w-5 h-5 text-indigo-600 mx-auto mb-1.5" />
              <div className="font-bold text-slate-900 text-lg">{testDetail.testLevel}</div>
              <div className="text-xs text-slate-500 font-medium">Proficiency Level</div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 text-center border border-slate-100">
              <FileText className="w-5 h-5 text-indigo-600 mx-auto mb-1.5" />
              <div className="font-bold text-slate-900 text-lg">{testDetail.skillType}</div>
              <div className="text-xs text-slate-500 font-medium">Core Skill</div>
            </div>
          </div>

          {errorMessage && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm font-medium">
              {errorMessage}
            </div>
          )}

          {!hasAccessPermission ? (
            <div className="text-center py-4 bg-amber-50/70 border border-amber-200 rounded-2xl p-6">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-3">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-amber-900 text-base mb-1">VIP Subscription Required</h3>
              <p className="text-sm text-amber-700 mb-5 max-w-md mx-auto">
                This practice test is reserved for VIP members. Upgrade your plan to unlock unlimited access to all VIP materials.
              </p>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold px-6 py-2.5 rounded-xl transition-colors shadow-xs"
              >
                Upgrade to VIP
              </Link>
            </div>
          ) : (
            <Button
              size="lg"
              onClick={handleStartTestAttempt}
              isLoading={isStartingAttempt}
              className="w-full justify-center text-base py-3.5 shadow-xs"
            >
              <PlayCircle className="w-5 h-5" />
              {isStartingAttempt ? 'Initializing Test Attempt...' : 'Start Test Now'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
