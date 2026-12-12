import type { TestContentResponse, QuestionForAttemptResponse } from '@/types/test';
import ExamQuestionItem from './ExamQuestionItem';
import ExamRightSidebar from './ExamRightSidebar';

interface ReadingExamLayoutProps {
  testContents: TestContentResponse[];
  contentQuestionMap: Record<string, QuestionForAttemptResponse[]>;
  orderedQuestions: QuestionForAttemptResponse[];
  activeTabIdx: number;
  onSelectTab: (idx: number) => void;
  isDocumentAi: boolean;
  showDocumentContent: boolean;
  onToggleDocumentContent: (show: boolean) => void;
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

export default function ReadingExamLayout({
  testContents,
  contentQuestionMap,
  orderedQuestions,
  activeTabIdx,
  onSelectTab,
  isDocumentAi,
  showDocumentContent,
  onToggleDocumentContent,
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
}: ReadingExamLayoutProps) {
  const currentContent = testContents[activeTabIdx];
  const currentQuestions = currentContent ? contentQuestionMap[currentContent.id] || [] : [];

  // For Document AI tests, passage is hidden unless showDocumentContent is toggled ON.
  // For standard Reading tests, passage is always visible on the left.
  const shouldShowPassagePanel = isDocumentAi ? showDocumentContent : true;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Sub-header: Passage tabs + Optional "Hiển thị nội dung" ONLY for Document AI tests */}
      <div className="border-b border-slate-200 bg-slate-50/60 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {isDocumentAi && (
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={showDocumentContent}
                onChange={(e) => onToggleDocumentContent(e.target.checked)}
                className="sr-only"
              />
              <div
                className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                  showDocumentContent ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    showDocumentContent ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </div>
              <span>Hiển thị nội dung</span>
            </label>
          )}

          {/* Passage Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {testContents.map((content, idx) => {
              const isActive = activeTabIdx === idx;
              return (
                <button
                  key={content.id}
                  type="button"
                  onClick={() => onSelectTab(idx)}
                  className={`px-4 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {content.title || `Passage ${idx + 1}`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
        {/* Left Panel: Reading Passage */}
        {shouldShowPassagePanel && (
          <div className="lg:w-[48%] p-6 sm:p-8 overflow-y-auto max-h-[calc(100vh-120px)] bg-white">
            {currentContent?.passageContent ? (
              <div className="prose max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4 font-serif">
                <h3 className="font-sans font-bold text-lg text-slate-900 border-b border-slate-100 pb-2">
                  {currentContent.title}
                </h3>
                {currentContent.passageContent.split('\n\n').map((paragraph, pIdx) => (
                  <p key={pIdx} className="text-justify">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 text-sm italic">
                Không có đoạn văn bài đọc cho phần này.
              </div>
            )}
          </div>
        )}

        {/* Middle / Main Panel: Questions */}
        <div
          className={`${
            shouldShowPassagePanel ? 'lg:w-[34%]' : 'lg:w-[82%]'
          } p-6 sm:p-8 overflow-y-auto max-h-[calc(100vh-120px)] bg-slate-50/40`}
        >
          <div className={`${shouldShowPassagePanel ? '' : 'max-w-3xl mx-auto'} space-y-8`}>
            {currentQuestions.length > 0 ? (
              currentQuestions.map((q) => {
                const globalIndex =
                  orderedQuestions.findIndex((item) => item.questionId === q.questionId) + 1;
                return (
                  <ExamQuestionItem
                    key={q.questionId}
                    question={q}
                    globalIndex={globalIndex}
                    fallbackType={currentContent?.questionType}
                    userAnswer={userAnswers[q.questionId] || ''}
                    isFlagged={!!flaggedQuestions[q.questionId]}
                    onAnswerChange={onAnswerChange}
                    onToggleFlag={onToggleFlag}
                    setQuestionRef={setQuestionRef}
                  />
                );
              })
            ) : (
              <div className="text-center py-12 text-slate-400 text-sm">
                Chưa có câu hỏi nào trong phần này.
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Sticky Timer & Palette */}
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
          defaultGroupPrefix="Passage"
          widthClass="lg:w-[18%]"
        />
      </div>
    </div>
  );
}
