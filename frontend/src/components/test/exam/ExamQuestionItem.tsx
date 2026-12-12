import type { QuestionForAttemptResponse, QuestionType } from '@/types/test';

interface ExamQuestionItemProps {
  question: QuestionForAttemptResponse;
  globalIndex: number;
  fallbackType?: QuestionType | null;
  userAnswer: string;
  isFlagged: boolean;
  onAnswerChange: (questionId: string, answer: string) => void;
  onToggleFlag: (questionId: string) => void;
  setQuestionRef: (questionId: string, el: HTMLDivElement | null) => void;
}

export default function ExamQuestionItem({
  question,
  globalIndex,
  fallbackType,
  userAnswer,
  isFlagged,
  onAnswerChange,
  onToggleFlag,
  setQuestionRef,
}: ExamQuestionItemProps) {
  const qType = question.questionType || fallbackType || 'MULTIPLE_CHOICE';

  return (
    <div
      ref={(el) => setQuestionRef(question.questionId, el)}
      className="space-y-3"
    >
      {/* Question Header & Content */}
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggleFlag(question.questionId)}
          className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition cursor-pointer ${
            isFlagged
              ? 'bg-amber-400 text-white shadow-sm'
              : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
          }`}
          title="Bấm để đánh dấu câu hỏi review"
        >
          {globalIndex}
        </button>

        <div className="flex-1 text-sm font-medium text-slate-800 leading-snug pt-0.5">
          {question.questionContent}
        </div>
      </div>

      {/* Question Interactive Input */}
      <div className="ml-10">
        {qType === 'MULTIPLE_CHOICE' || qType === 'MATCHING_HEADING' ? (
          question.options && question.options.length > 0 ? (
            <div className="space-y-2">
              {question.options.map((opt, oIdx) => {
                const letter = String.fromCharCode(65 + oIdx);
                const isSelected =
                  userAnswer === opt.id || userAnswer === opt.optionContent;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-2.5 p-2 rounded-lg cursor-pointer transition text-sm ${
                      isSelected
                        ? 'bg-blue-50 text-blue-900 font-semibold'
                        : 'hover:bg-slate-100/80 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question_${question.questionId}`}
                      value={opt.id}
                      checked={isSelected}
                      onChange={() => onAnswerChange(question.questionId, opt.id)}
                      className="mt-0.5 text-blue-600 focus:ring-blue-500"
                    />
                    <span>
                      <strong className="mr-1">{letter}.</strong> {opt.optionContent}
                    </span>
                  </label>
                );
              })}
            </div>
          ) : (
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => onAnswerChange(question.questionId, e.target.value)}
              placeholder="Nhập đáp án (VD: A, B, C...)"
              className="w-full sm:w-80 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          )
        ) : qType === 'TRUE_FALSE_NOT_GIVEN' ? (
          <div className="space-y-1.5">
            {['TRUE', 'FALSE', 'NOT GIVEN'].map((val) => {
              const isSelected = userAnswer.toUpperCase() === val;
              return (
                <label
                  key={val}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg cursor-pointer transition text-sm w-fit ${
                    isSelected
                      ? 'bg-blue-50 text-blue-900 font-semibold'
                      : 'hover:bg-slate-100/80 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question_${question.questionId}`}
                    value={val}
                    checked={isSelected}
                    onChange={() => onAnswerChange(question.questionId, val)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span>{val}</span>
                </label>
              );
            })}
          </div>
        ) : qType === 'OPEN_ENDED' ? (
          <textarea
            rows={4}
            value={userAnswer}
            onChange={(e) => onAnswerChange(question.questionId, e.target.value)}
            placeholder="Nhập câu trả lời của bạn..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        ) : (
          /* FILL_IN_THE_BLANK */
          <input
            type="text"
            value={userAnswer}
            onChange={(e) => onAnswerChange(question.questionId, e.target.value)}
            placeholder="Nhập câu trả lời..."
            className="w-full sm:w-80 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        )}
      </div>
    </div>
  );
}
