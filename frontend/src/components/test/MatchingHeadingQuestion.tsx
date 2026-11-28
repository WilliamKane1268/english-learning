import type { QuestionOptionResponse } from '@/types/test';

interface MatchingHeadingProps {
  options: QuestionOptionResponse[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function MatchingHeadingQuestion({
  options,
  value,
  onChange,
  disabled = false,
}: MatchingHeadingProps) {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-slate-300">
        Chọn tiêu đề phù hợp (Heading):
      </label>
      <select
        value={value || ''}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm font-medium transition-all cursor-pointer"
      >
        <option value="">-- Chọn tiêu đề tương ứng --</option>
        {options.map((opt, idx) => (
          <option key={opt.id} value={opt.id}>
            {opt.optionContent || `Heading ${idx + 1}`}
          </option>
        ))}
      </select>
    </div>
  );
}
