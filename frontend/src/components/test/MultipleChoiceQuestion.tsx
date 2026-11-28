import type { QuestionOptionResponse } from '@/types/test';

interface MultipleChoiceProps {
  options: QuestionOptionResponse[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function MultipleChoiceQuestion({
  options,
  value,
  onChange,
  disabled = false,
}: MultipleChoiceProps) {
  return (
    <div className="space-y-3">
      {options.map((opt, optIdx) => {
        const isSelected = value === opt.id;
        const letter = String.fromCharCode(65 + optIdx);

        return (
          <div
            key={opt.id}
            onClick={() => !disabled && onChange(opt.id)}
            className={`p-4 rounded-2xl border transition-all duration-200 flex items-center gap-4 cursor-pointer select-none ${
              isSelected
                ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md'
                : 'bg-slate-800/80 border-slate-700/80 text-slate-200 hover:bg-slate-800 hover:border-slate-600'
            } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${
                isSelected
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-700 text-slate-300'
              }`}
            >
              {letter}
            </div>
            <span className="text-sm sm:text-base font-medium flex-1">{opt.optionContent}</span>
          </div>
        );
      })}
    </div>
  );
}
