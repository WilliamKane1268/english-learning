import { useState, useRef, useEffect } from 'react';
import type { TestContentResponse, QuestionForAttemptResponse } from '@/types/test';
import { Mic, MicOff, Volume2, Square, Sparkles } from 'lucide-react';
import ExamRightSidebar from './ExamRightSidebar';

interface SpeakingExamLayoutProps {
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

export default function SpeakingExamLayout({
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
}: SpeakingExamLayoutProps) {
  const currentContent = testContents[activeTabIdx];
  const currentQuestions = currentContent ? contentQuestionMap[currentContent.id] || [] : [];

  // Voice recording & speech recognition state per question
  const [recordingQId, setRecordingQId] = useState<string | null>(null);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});
  const [micNote, setMicNote] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakPrompt = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Trình duyệt của bạn không hỗ trợ đọc văn bản thành giọng nói.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const startRecording = async (questionId: string) => {
    setMicNote(null);
    if (recordingQId) {
      stopRecording();
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrls((prev) => ({ ...prev, [questionId]: url }));
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecordingQId(questionId);

      // Optional Web Speech API live transcription if supported
      const SpeechRec =
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .SpeechRecognition ||
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .webkitSpeechRecognition;

      if (typeof SpeechRec === 'function') {
        const recognition = new (SpeechRec as new () => {
          lang: string;
          continuous: boolean;
          interimResults: boolean;
          onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          start: () => void;
          stop: () => void;
        })();
        recognition.lang = 'en-US';
        recognition.continuous = true;
        recognition.interimResults = false;

        const baseAnswer = userAnswers[questionId] || '';
        recognition.onresult = (event) => {
          let transcript = '';
          for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript + ' ';
          }
          const combined = (baseAnswer ? baseAnswer + ' ' : '') + transcript.trim();
          onAnswerChange(questionId, combined);
        };

        recognition.start();
        recognitionRef.current = recognition;
      }
    } catch {
      setMicNote(
        'Không thể truy cập Microphone (hoặc thiết bị chưa cấp quyền). Bạn vẫn có thể gõ trực tiếp câu trả lời vào khung bên dưới.'
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop error
      }
      recognitionRef.current = null;
    }
    setRecordingQId(null);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Sub-header: Speaking Parts */}
      <div className="border-b border-slate-200 bg-rose-50/40 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-100 border border-rose-200 px-3 py-1 rounded-md mr-2">
            <Mic className="w-3.5 h-3.5" />
            <span>Speaking Studio</span>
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
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {content.title || `Speaking Part ${idx + 1}`}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500">
          Ghi âm giọng nói hoặc nhập câu trả lời Speaking để đối chiếu đáp án mẫu sau khi nộp
        </span>
      </div>

      {/* Main Split: 80% Speaking Stage | 20% Right Sidebar */}
      <div className="flex-1 flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
        {/* 80% Speaking Studio */}
        <div className="lg:w-[80%] p-6 sm:p-8 overflow-y-auto max-h-[calc(100vh-120px)] bg-slate-50/50 space-y-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Examiner Cue Card */}
            {currentContent?.passageContent && (
              <div className="bg-gradient-to-br from-rose-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-100">
                  <Sparkles className="w-4 h-4" />
                  <span>Examiner Cue Card • {currentContent.title}</span>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-white/95">
                  {currentContent.passageContent}
                </p>
              </div>
            )}

            {micNote && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
                {micNote}
              </div>
            )}

            {/* Interactive Speaking Question Cards */}
            <div className="space-y-6">
              {currentQuestions.map((q) => {
                const globalIndex =
                  orderedQuestions.findIndex((item) => item.questionId === q.questionId) + 1;
                const val = userAnswers[q.questionId] || '';
                const isFlagged = !!flaggedQuestions[q.questionId];
                const isRec = recordingQId === q.questionId;
                const recordedAudio = audioUrls[q.questionId];

                return (
                  <div
                    key={q.questionId}
                    ref={(el) => setQuestionRef(q.questionId, el)}
                    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <button
                          type="button"
                          onClick={() => onToggleFlag(q.questionId)}
                          className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition cursor-pointer ${
                            isFlagged
                              ? 'bg-amber-400 text-white shadow-sm'
                              : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                          }`}
                          title="Đánh dấu review"
                        >
                          {globalIndex}
                        </button>
                        <h3 className="text-base font-bold text-slate-900 leading-snug pt-0.5">
                          {q.questionContent}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => speakPrompt(q.questionContent)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
                          title="Nghe giám khảo đọc câu hỏi"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Nghe câu hỏi</span>
                        </button>

                        {isRec ? (
                          <button
                            type="button"
                            onClick={stopRecording}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold animate-pulse cursor-pointer"
                          >
                            <Square className="w-3.5 h-3.5 fill-current" />
                            <span>Dừng ghi âm</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startRecording(q.questionId)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition cursor-pointer"
                          >
                            <Mic className="w-3.5 h-3.5" />
                            <span>Ghi âm trả lời</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isRec && (
                      <div className="flex items-center gap-2 text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-2 rounded-lg border border-rose-100">
                        <MicOff className="w-4 h-4 animate-bounce" />
                        <span>Đang ghi âm câu trả lời của bạn bằng tiếng Anh...</span>
                      </div>
                    )}

                    {recordedAudio && (
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-600 shrink-0">
                          Bản thu âm của bạn:
                        </span>
                        <audio controls src={recordedAudio} className="h-8 flex-1" />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                        Nội dung câu trả lời (Transcript / Text)
                      </label>
                      <textarea
                        rows={4}
                        value={val}
                        onChange={(e) => onAnswerChange(q.questionId, e.target.value)}
                        placeholder="Gõ câu trả lời tiếng Anh của bạn hoặc dùng nút Ghi âm để hệ thống chuyển giọng nói thành văn bản..."
                        className="w-full p-3.5 rounded-xl border border-slate-300 bg-slate-50/40 focus:bg-white text-slate-800 text-sm leading-relaxed focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100 transition"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sidebar (20%) */}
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
          defaultGroupPrefix="Part"
          widthClass="lg:w-[20%]"
        />
      </div>
    </div>
  );
}
