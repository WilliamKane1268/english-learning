import type { TestContentResponse, QuestionForAttemptResponse } from '@/types/test';
import { PenTool, FileText, AlignLeft } from 'lucide-react';
import ExamRightSidebar from './ExamRightSidebar';

interface WritingExamLayoutProps {
  testContents: TestContentResponse[];
  contentQuestionMap: Record<string, QuestionForAttemptResponse[]>;
  orderedQuestions: QuestionForAttemptResponse[];
  activeTabIdx: number;
  onSelectTab: (idx: number) => void;
  userAnswers: Record<string, string>;
  flaggedQuestions: Record<string, boolean>;
  onAnswerChange: (questionId: string, answer: string) => void;
  onToggleFlag: (questionId: string) => void;
  setQuestionRef: (questionId: string, el: HTMLDivElement | null) => void;
  timeLeft: number | null;
  formatTime: (secs: number) => string;
  onOpenSubmitModal: () => void;
  onManualSave: () => void;
  onJumpToQuestion: (questionId: string, contentIdx: number) => void;
}

export default function WritingExamLayout({
  testContents,
  contentQuestionMap,
  orderedQuestions,
  activeTabIdx,
  onSelectTab,
  userAnswers,
  flaggedQuestions,
  onAnswerChange,
  onToggleFlag,
  setQuestionRef,
  timeLeft,
  formatTime,
  onOpenSubmitModal,
  onManualSave,
  onJumpToQuestion,
}: WritingExamLayoutProps) {
  const currentContent = testContents[activeTabIdx];
  const currentQuestions = currentContent ? contentQuestionMap[currentContent.id] || [] : [];

  const countWords = (text: string) => {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  };

  const totalWordsInPart = currentQuestions.reduce(
    (sum, q) => sum + countWords(userAnswers[q.questionId] || ''),
    0
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Sub-header: Writing Task Tabs */}
      <div className="border-b border-slate-200 bg-amber-50/40 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-100 border border-amber-200 px-3 py-1 rounded-md mr-2">
            <PenTool className="w-3.5 h-3.5" />
            <span>Writing Studio</span>
          </span>

          {testContents.map((content, idx) => {
            const isActive = activeTabIdx === idx;
            return (
              <button
                key={content.id}
                type="button"
                onClick={() => onSelectTab(idx)}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {content.title || `Writing Task ${idx + 1}`}
              </button>
            );
          })}
        </div>

        <div className="text-xs font-bold text-slate-600 flex items-center gap-2">
          <AlignLeft className="w-4 h-4 text-amber-600" />
          <span>Tổng số từ trong phần này:</span>
          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-mono">
            {totalWordsInPart} từ
          </span>
        </div>
      </div>

      {/* Split Workspace: 42% Topic & Guidelines | 38% Essay Editors | 20% Right Sidebar */}
      <div className="flex-1 flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
        {/* Left Panel: Writing Prompt Card */}
        <div className="lg:w-[42%] p-6 sm:p-8 overflow-y-auto max-h-[calc(100vh-120px)] bg-white space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
            <FileText className="w-4 h-4" />
            <span>Đề bài & Hướng dẫn viết</span>
          </div>

          <div className="p-6 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">{currentContent?.title}</h2>
            <div className="text-sm sm:text-base text-slate-700 leading-relaxed space-y-3 font-serif">
              {currentContent?.passageContent ? (
                currentContent.passageContent.split('\n\n').map((para, idx) => (
                  <p key={idx} className="text-justify">
                    {para}
                  </p>
                ))
              ) : (
                <p className="italic text-slate-400">Hãy trả lời đầy đủ các yêu cầu bên phải.</p>
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 space-y-1.5">
            <p className="font-bold text-slate-700">💡 Tiêu chí Writing chuẩn IELTS:</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Trả lời đúng trọng tâm, đủ ý và lập luận logic (Task Response).</li>
              <li>Sử dụng từ nối mạch lạc (Coherence & Cohesion).</li>
              <li>Đa dạng từ vựng học thuật và cấu trúc ngữ pháp (Lexical & Grammar).</li>
            </ul>
          </div>
        </div>

        {/* Middle Panel: Dedicated Writing Editors per Question */}
        <div className="lg:w-[38%] p-6 sm:p-8 overflow-y-auto max-h-[calc(100vh-120px)] bg-slate-50/50 space-y-6">
          {currentQuestions.map((q) => {
            const globalIndex =
              orderedQuestions.findIndex((item) => item.questionId === q.questionId) + 1;
            const val = userAnswers[q.questionId] || '';
            const isFlagged = !!flaggedQuestions[q.questionId];
            const words = countWords(val);

            return (
              <div
                key={q.questionId}
                ref={(el) => setQuestionRef(q.questionId, el)}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleFlag(q.questionId)}
                    className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition cursor-pointer ${
                      isFlagged
                        ? 'bg-amber-400 text-white shadow-sm'
                        : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                    }`}
                    title="Đánh dấu review"
                  >
                    {globalIndex}
                  </button>
                  <p className="text-sm font-bold text-slate-900 leading-snug pt-0.5">
                    {q.questionContent}
                  </p>
                </div>

                <textarea
                  rows={6}
                  value={val}
                  onChange={(e) => onAnswerChange(q.questionId, e.target.value)}
                  placeholder="Viết câu trả lời tiếng Anh của bạn tại đây..."
                  className="w-full p-4 rounded-xl border border-slate-300 bg-slate-50/40 focus:bg-white text-slate-800 text-sm leading-relaxed focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition resize-y min-h-[140px]"
                />

                <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                  <span>{words} từ</span>
                  <span>{val.length} ký tự</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Panel */}
        <ExamRightSidebar
          timeLeft={timeLeft}
          formatTime={formatTime}
          onOpenSubmitModal={onOpenSubmitModal}
          onManualSave={onManualSave}
          testContents={testContents}
          contentQuestionMap={contentQuestionMap}
          orderedQuestions={orderedQuestions}
          userAnswers={userAnswers}
          flaggedQuestions={flaggedQuestions}
          onJumpToQuestion={onJumpToQuestion}
          defaultGroupPrefix="Task"
          widthClass="lg:w-[20%]"
        />
      </div>
    </div>
  );
}
