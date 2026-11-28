import { PenLine } from 'lucide-react';

interface OpenEndedProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function OpenEndedQuestion({
  value,
  onChange,
  placeholder = 'Nhập câu trả lời của bạn vào đây (tiếng Anh)...',
  disabled = false,
}: OpenEndedProps) {
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  const charCount = value.length;

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <textarea
          rows={6}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full p-4 rounded-2xl bg-slate-800/90 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm sm:text-base leading-relaxed transition-all resize-y min-h-[140px]"
        />
        <div className="absolute right-3 bottom-3 flex items-center gap-3 text-xs text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-lg backdrop-blur-xs border border-slate-700">
          <div className="flex items-center gap-1 font-mono">
            <PenLine className="w-3.5 h-3.5 text-indigo-400" />
            <span>{wordCount} từ</span>
          </div>
          <span className="text-slate-600">|</span>
          <span className="font-mono">{charCount} ký tự</span>
        </div>
      </div>
      <p className="text-[12px] text-slate-400 italic">
        💡 Hãy chú ý ngữ pháp, từ vựng và trả lời trực tiếp vào trọng tâm câu hỏi.
      </p>
    </div>
  );
}
