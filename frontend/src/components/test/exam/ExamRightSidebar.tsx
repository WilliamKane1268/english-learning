import type { TestContentResponse, QuestionForAttemptResponse } from '@/types/test';

interface ExamRightSidebarProps {
  timeLeft: number | null;
  formatTime: (secs: number) => string;
  onOpenSubmitModal: () => void;
  onManualSave: () => void;
  testContents: TestContentResponse[];
  contentQuestionMap: Record<string, QuestionForAttemptResponse[]>;
  orderedQuestions: QuestionForAttemptResponse[];
  userAnswers: Record<string, string>;
  flaggedQuestions: Record<string, boolean>;
  onJumpToQuestion: (questionId: string, contentIdx: number) => void;
  defaultGroupPrefix?: string;
  widthClass?: string;
}

export default function ExamRightSidebar({
  timeLeft,
  formatTime,
  onOpenSubmitModal,
  onManualSave,
  testContents,
  contentQuestionMap,
  orderedQuestions,
  userAnswers,
  flaggedQuestions,
  onJumpToQuestion,
  defaultGroupPrefix = 'Part',
  widthClass = 'lg:w-[20%]',
}: ExamRightSidebarProps) {
  return (
    <aside
      className={`${widthClass} p-5 bg-white overflow-y-auto max-h-[calc(100vh-120px)] space-y-5 shrink-0`}
    >
      {/* Timer Display */}
      <div>
        <div className="text-xs text-slate-500 font-medium">Thời gian còn lại:</div>
        <div
          className={`text-2xl font-black tracking-tight mt-0.5 ${
            timeLeft !== null && timeLeft <= 300 ? 'text-rose-600 animate-pulse' : 'text-slate-800'
          }`}
        >
          {timeLeft !== null ? formatTime(timeLeft) : '--:--'}
        </div>
      </div>

      {/* Submit Test Button */}
      <button
        type="button"
        onClick={onOpenSubmitModal}
        className="w-full py-2 px-4 rounded border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white font-bold text-sm tracking-wide transition shadow-sm text-center cursor-pointer"
      >
        NỘP BÀI
      </button>

      {/* Restore / Save link */}
      <div className="text-right">
        <button
          type="button"
          onClick={onManualSave}
          className="text-xs text-rose-500 hover:text-rose-600 font-medium inline-flex items-center gap-1 cursor-pointer"
        >
          Khôi phục/lưu bài làm ▶
        </button>
      </div>

      {/* Notice */}
      <p className="text-[11px] text-amber-600 italic leading-snug">
        Chú ý: bạn có thể click vào số thứ tự câu hỏi trong bài để đánh dấu review
      </p>

      {/* Question Numbers Grouped by TestContent */}
      <div className="space-y-4 pt-2 border-t border-slate-100">
        {testContents.map((content, cIdx) => {
          const cQuestions = contentQuestionMap[content.id] || [];
          const groupName = `${defaultGroupPrefix} ${cIdx + 1}`;

          return (
            <div key={content.id} className="space-y-2">
              <div className="text-xs font-bold text-slate-700 truncate" title={content.title}>
                {content.title || groupName}
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {cQuestions.map((q) => {
                  const globalIdx =
                    orderedQuestions.findIndex((item) => item.questionId === q.questionId) + 1;
                  const hasAns = !!userAnswers[q.questionId]?.trim();
                  const isFlagged = !!flaggedQuestions[q.questionId];

                  let btnStyle = 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50';
                  if (isFlagged) {
                    btnStyle = 'border-amber-400 bg-amber-100 text-amber-800 font-bold';
                  } else if (hasAns) {
                    btnStyle = 'border-blue-500 bg-blue-600 text-white font-bold';
                  }

                  return (
                    <button
                      key={q.questionId}
                      type="button"
                      onClick={() => onJumpToQuestion(q.questionId, cIdx)}
                      className={`h-7 border rounded text-xs flex items-center justify-center transition cursor-pointer ${btnStyle}`}
                    >
                      {globalIdx}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
