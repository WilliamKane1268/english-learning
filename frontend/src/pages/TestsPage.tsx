import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { testApi } from '@/api/testApi';
import type { TestSummaryResponse, SkillType, TestLevel, AccessLevel } from '@/types/test';
import {
  Search,
  Clock,
  Sparkles,
  ArrowRight,
  Filter,
  Layers,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';

const SKILLS: { label: string; value: SkillType | 'ALL' }[] = [
  { label: 'Tất cả kỹ năng', value: 'ALL' },
  { label: 'Listening', value: 'LISTENING' },
  { label: 'Reading', value: 'READING' },
  { label: 'Writing', value: 'WRITING' },
  { label: 'Speaking', value: 'SPEAKING' },
];

const LEVELS: { label: string; value: TestLevel | 'ALL' }[] = [
  { label: 'Tất cả trình độ', value: 'ALL' },
  { label: 'Beginner', value: 'BEGINNER' },
  { label: 'Intermediate', value: 'INTERMEDIATE' },
  { label: 'Advanced', value: 'ADVANCED' },
  { label: 'A1', value: 'A1' },
  { label: 'A2', value: 'A2' },
  { label: 'B1', value: 'B1' },
  { label: 'B2', value: 'B2' },
  { label: 'C1', value: 'C1' },
  { label: 'C2', value: 'C2' },
];

const VALID_SKILLS: SkillType[] = ['LISTENING', 'READING', 'WRITING', 'SPEAKING'];

export default function TestsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const skillFromUrl = searchParams.get('skill')?.toUpperCase() as SkillType | undefined;
  const initialSkill: SkillType | 'ALL' =
    skillFromUrl && VALID_SKILLS.includes(skillFromUrl) ? skillFromUrl : 'ALL';

  const [tests, setTests] = useState<TestSummaryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<SkillType | 'ALL'>(initialSkill);
  const [selectedLevel, setSelectedLevel] = useState<TestLevel | 'ALL'>('ALL');
  const [selectedAccess, setSelectedAccess] = useState<AccessLevel | 'ALL'>('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 9;

  // Sync URL ?skill=... when navigating from HomePage or browser history
  useEffect(() => {
    const paramSkill = searchParams.get('skill')?.toUpperCase() as SkillType | undefined;
    const nextSkill: SkillType | 'ALL' =
      paramSkill && VALID_SKILLS.includes(paramSkill) ? paramSkill : 'ALL';
    setSelectedSkill(nextSkill);
    setCurrentPage(0);
  }, [searchParams]);

  const loadTests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let response;
      if (searchKeyword.trim()) {
        response = await testApi.searchTests(searchKeyword.trim(), currentPage, pageSize);
      } else if (selectedSkill !== 'ALL' || selectedLevel !== 'ALL' || selectedAccess !== 'ALL') {
        response = await testApi.filterTests(
          {
            skillType: selectedSkill === 'ALL' ? undefined : selectedSkill,
            testLevel: selectedLevel === 'ALL' ? undefined : selectedLevel,
            accessLevel: selectedAccess === 'ALL' ? undefined : selectedAccess,
          },
          currentPage,
          pageSize
        );
      } else {
        response = await testApi.getAllTests(currentPage, pageSize);
      }

      setTests(response.content || []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
    } catch (err: unknown) {
      console.error('Failed to load tests:', err);
      const apiErr = err as { message?: string };
      setError(apiErr?.message || 'Không thể tải danh sách bài kiểm tra. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }, [searchKeyword, selectedSkill, selectedLevel, selectedAccess, currentPage]);

  useEffect(() => {
    loadTests();
  }, [loadTests]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(0);
    loadTests();
  };

  const skillBadgeColors: Record<SkillType, string> = useMemo(() => ({
    LISTENING: 'bg-blue-50 text-blue-700 border-blue-200',
    READING: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    WRITING: 'bg-amber-50 text-amber-700 border-amber-200',
    SPEAKING: 'bg-purple-50 text-purple-700 border-purple-200',
  }), []);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Thư viện bài kiểm tra</h1>
        <p className="mt-1 text-sm text-slate-500">
          Luyện tập đầy đủ 4 kỹ năng tiếng Anh với các đề thi chuẩn hóa thời gian thực.
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        {/* Search bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm bài thi theo tiêu đề..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm font-medium transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
          >
            Tìm kiếm
          </button>
        </form>

        {/* Filter Badges */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase tracking-wider mr-2">
            <Filter className="w-3.5 h-3.5" /> Bộ lọc:
          </div>

          {/* Skill Filter */}
          <select
            value={selectedSkill}
            onChange={(e) => {
              const val = e.target.value as SkillType | 'ALL';
              setSelectedSkill(val);
              setCurrentPage(0);
              const nextParams = new URLSearchParams(searchParams);
              if (val === 'ALL') {
                nextParams.delete('skill');
              } else {
                nextParams.set('skill', val);
              }
              setSearchParams(nextParams, { replace: true });
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 focus:outline-hidden focus:border-indigo-500 text-xs cursor-pointer"
          >
            {SKILLS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          {/* Level Filter */}
          <select
            value={selectedLevel}
            onChange={(e) => {
              setSelectedLevel(e.target.value as TestLevel | 'ALL');
              setCurrentPage(0);
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 focus:outline-hidden focus:border-indigo-500 text-xs cursor-pointer"
          >
            {LEVELS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>

          {/* Access Filter */}
          <select
            value={selectedAccess}
            onChange={(e) => {
              setSelectedAccess(e.target.value as AccessLevel | 'ALL');
              setCurrentPage(0);
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 focus:outline-hidden focus:border-indigo-500 text-xs cursor-pointer"
          >
            <option value="ALL">Tất cả gói truy cập</option>
            <option value="FREE">Miễn phí (FREE)</option>
            <option value="VIP">Dành cho VIP</option>
          </select>

          <span className="ml-auto text-slate-400 font-medium">
            Tìm thấy <strong className="text-slate-800">{totalElements}</strong> bài kiểm tra
          </span>
        </div>
      </div>

      {/* Content State */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-500">Đang tải danh sách bài thi...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700 text-sm">
          {error}
        </div>
      ) : tests.length === 0 ? (
        <EmptyState
          title="Không tìm thấy bài thi phù hợp"
          description="Hãy thử thay đổi từ khóa tìm kiếm hoặc bỏ bớt các bộ lọc kỹ năng, cấp độ."
          actionText="Đặt lại bộ lọc"
          onAction={() => {
            setSearchKeyword('');
            setSelectedSkill('ALL');
            setSelectedLevel('ALL');
            setSelectedAccess('ALL');
            setCurrentPage(0);
            setSearchParams({}, { replace: true });
          }}
        />
      ) : (
        <>
          {/* Tests Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.map((test) => (
              <div
                key={test.id}
                onClick={() => navigate(`/tests/${test.id}`)}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-xl hover:border-indigo-300 transition-all duration-200 flex flex-col justify-between cursor-pointer group transform hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                        skillBadgeColors[test.skillType] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {test.skillType}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {test.testLevel}
                      </span>
                      {test.accessLevel === 'VIP' && (
                        <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200">
                          <Sparkles className="w-3 h-3 text-amber-500" /> VIP
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug line-clamp-2">
                    {test.title}
                  </h3>

                  <div className="mt-4 flex items-center gap-4 text-xs font-medium text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{test.durationMinutes} phút</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-slate-400" />
                      <span>Trắc nghiệm tiêu chuẩn</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-600 group-hover:underline">Xem chi tiết</span>
                  <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-indigo-600 group-hover:text-white text-slate-600 flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={currentPage === 0}
                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                Trang trước
              </button>
              <span className="px-4 py-2 text-xs font-bold text-slate-600">
                Trang {currentPage + 1} / {totalPages}
              </span>
              <button
                disabled={currentPage >= totalPages - 1}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                Trang sau
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
