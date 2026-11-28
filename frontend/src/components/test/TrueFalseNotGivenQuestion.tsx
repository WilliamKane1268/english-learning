interface TrueFalseNotGivenProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const CHOICES = [
  { value: 'TRUE', label: 'TRUE' },
  { value: 'FALSE', label: 'FALSE' },
  { value: 'NOT GIVEN', label: 'NOT GIVEN' },
];

export default function TrueFalseNotGivenQuestion({
  value,
  onChange,
  disabled = false,
}: TrueFalseNotGivenProps) {
  return (
    <div className="flex flex-wrap gap-3 py-2">
      {CHOICES.map((choice) => {
        const isSelected = value?.toUpperCase() === choice.value;

        return (
          <button
            key={choice.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(choice.value)}
            className={`px-6 py-2.5 rounded-xl border text-xs sm:text-sm font-bold tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2.5 ${
              isSelected
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md ring-2 ring-indigo-400/30'
                : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:bg-slate-700/80 hover:border-slate-600'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <span
              className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                isSelected ? 'border-white bg-white' : 'border-slate-500'
              }`}
            >
              {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />}
            </span>
            <span>{choice.label}</span>
          </button>
        );
      })}
    </div>
  );
}
