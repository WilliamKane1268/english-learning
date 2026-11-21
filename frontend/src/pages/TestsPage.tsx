import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Clock, Lock, ChevronLeft, ChevronRight } from 'lucide-react';
import { testApi } from '@/api/testApi';
import type { TestSummaryResponse, SkillType, TestLevel, AccessLevel } from '@/types/test';
import type { PageResponse } from '@/types/common';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';

const SKILL_TYPES: SkillType[] = ['LISTENING', 'READING', 'SPEAKING', 'WRITING'];
const TEST_LEVELS: TestLevel[] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const ACCESS_LEVELS: AccessLevel[] = ['FREE', 'VIP'];

const skillColors: Record<SkillType, string> = {
  LISTENING: 'bg-blue-50 text-blue-700',
  READING: 'bg-green-50 text-green-700',
  SPEAKING: 'bg-purple-50 text-purple-700',
  WRITING: 'bg-orange-50 text-orange-700',
};

const levelColors: Record<string, string> = {
  BEGINNER: 'bg-emerald-50 text-emerald-700',
  INTERMEDIATE: 'bg-amber-50 text-amber-700',
  ADVANCED: 'bg-rose-50 text-rose-700',
  A1: 'bg-teal-50 text-teal-700',
  A2: 'bg-teal-50 text-teal-700',
  B1: 'bg-sky-50 text-sky-700',
  B2: 'bg-sky-50 text-sky-700',
  C1: 'bg-violet-50 text-violet-700',
  C2: 'bg-violet-50 text-violet-700',
};

function TestSummaryCard({ testSummary }: { testSummary: TestSummaryResponse }) {
  return (
    <Link
      to={`/tests/${testSummary.id}`}
      className="group bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md hover:border-indigo-300 transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${skillColors[testSummary.skillType]}`}>
          {testSummary.skillType}
        </span>
        {testSummary.accessLevel === 'VIP' && (
          <span className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
            <Lock className="w-3 h-3" /> VIP
          </span>
        )}
      </div>
      <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors mt-2 mb-3 line-clamp-2">
        {testSummary.title}
      </h3>
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <span className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          {testSummary.durationMinutes} min
        </span>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${levelColors[testSummary.testLevel] ?? 'bg-slate-100 text-slate-600'}`}>
          {testSummary.testLevel}
        </span>
      </div>
    </Link>
  );
}

export default function TestsPage() {
  const [testSummaryPage, setTestSummaryPage] = useState<PageResponse<TestSummaryResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [selectedSkillType, setSelectedSkillType] = useState<SkillType | ''>('');
  const [selectedTestLevel, setSelectedTestLevel] = useState<TestLevel | ''>('');
  const [selectedAccessLevel, setSelectedAccessLevel] = useState<AccessLevel | ''>('');
  const [currentPage, setCurrentPage] = useState(0);

  // Debounce search keyword
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(keyword), 400);
    return () => clearTimeout(timer);
  }, [keyword]);

  // Reset page index when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [debouncedKeyword, selectedSkillType, selectedTestLevel, selectedAccessLevel]);

  const loadTests = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      let pageResponse: PageResponse<TestSummaryResponse>;
      if (selectedSkillType || selectedTestLevel || selectedAccessLevel || debouncedKeyword) {
        pageResponse = await testApi.filterTests(
          {
            skillType: selectedSkillType || undefined,
            testLevel: selectedTestLevel || undefined,
            accessLevel: selectedAccessLevel || undefined,
            keyword: debouncedKeyword || undefined,
          },
          currentPage
        );
      } else {
        pageResponse = await testApi.getAllTests(currentPage);
      }
      setTestSummaryPage(pageResponse);
    } catch {
      setErrorMessage('Failed to load practice tests. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedKeyword, selectedSkillType, selectedTestLevel, selectedAccessLevel, currentPage]);

  useEffect(() => {
    loadTests();
  }, [loadTests]);

  const hasActiveFilters = Boolean(selectedSkillType || selectedTestLevel || selectedAccessLevel || debouncedKeyword);

  const handleClearFilters = () => {
    setKeyword('');
    setSelectedSkillType('');
    setSelectedTestLevel('');
    setSelectedAccessLevel('');
    setCurrentPage(0);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Practice Tests</h1>
        <p className="text-slate-500 mt-1">Sharpen your English skills with standard assessment tests.</p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-8 shadow-xs">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search tests by title or content..."
              value={keyword}
              onChange={event => setKeyword(event.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={selectedSkillType}
            onChange={event => setSelectedSkillType(event.target.value as SkillType | '')}
            className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Skills</option>
            {SKILL_TYPES.map(skill => (
              <option key={skill} value={skill}>{skill}</option>
            ))}
          </select>
          <select
            value={selectedTestLevel}
            onChange={event => setSelectedTestLevel(event.target.value as TestLevel | '')}
            className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Levels</option>
            {TEST_LEVELS.map(level => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
          <select
            value={selectedAccessLevel}
            onChange={event => setSelectedAccessLevel(event.target.value as AccessLevel | '')}
            className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Access</option>
            {ACCESS_LEVELS.map(access => (
              <option key={access} value={access}>{access}</option>
            ))}
          </select>
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="px-4 py-2.5 text-sm text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="py-20"><LoadingSpinner size="lg" /></div>
      ) : errorMessage ? (
        <div className="text-center py-20 text-rose-600 font-medium">{errorMessage}</div>
      ) : !testSummaryPage || testSummaryPage.content.length === 0 ? (
        <EmptyState
          title="No tests found"
          description="Try adjusting your search criteria or removing active filters."
          icon={<Filter className="w-12 h-12 text-slate-300" />}
        />
      ) : (
        <>
          <div className="text-sm text-slate-500 mb-4 font-medium">
            Showing {testSummaryPage.content.length} of {testSummaryPage.totalElements} tests
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {testSummaryPage.content.map(testSummary => (
              <TestSummaryCard key={testSummary.id} testSummary={testSummary} />
            ))}
          </div>

          {/* Pagination */}
          {testSummaryPage.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-10">
              <button
                onClick={() => setCurrentPage(prevPage => Math.max(0, prevPage - 1))}
                disabled={testSummaryPage.first}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                title="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm font-medium text-slate-600">
                Page {testSummaryPage.number + 1} of {testSummaryPage.totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prevPage => prevPage + 1)}
                disabled={testSummaryPage.last}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                title="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
