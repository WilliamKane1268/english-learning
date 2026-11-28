interface FillInTheBlankProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function FillInTheBlankQuestion({
  value,
  onChange,
  disabled = false,
}: FillInTheBlankProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <label className="text-sm font-semibold text-slate-350 shrink-0">
          Đáp án điền từ:
        </label>
        <input
          type="text"
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Nhập từ hoặc cụm từ cần điền..."
          className="flex-1 px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm font-medium transition-all"
        />
      </div>
      <p className="text-xs text-slate-400">
        Lưu ý: Viết chính xác chính tả (spelling) và chú ý số ít/số nhiều.
      </p>
    </div>
  );
}
