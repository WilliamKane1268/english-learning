import { useState, useRef, useEffect } from 'react';
import type { TestContentResponse, QuestionForAttemptResponse } from '@/types/test';
import { extractYoutubeVideoId } from '@/utils/youtube';
import { Play, Pause, Volume2, RotateCcw, Headphones, Video } from 'lucide-react';
import ExamQuestionItem from './ExamQuestionItem';
import ExamRightSidebar from './ExamRightSidebar';

interface ListeningExamLayoutProps {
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

export default function ListeningExamLayout({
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
}: ListeningExamLayoutProps) {
  const currentContent = testContents[activeTabIdx];
  const currentQuestions = currentContent ? contentQuestionMap[currentContent.id] || [] : [];
  const youtubeVideoId = extractYoutubeVideoId(currentContent?.mediaUrl);

  // Audio player state (used when NOT YouTube)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioVolume, setAudioVolume] = useState(0.85);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [audioLoadError, setAudioLoadError] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setAudioLoadError(false);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.playbackRate = playbackRate;
    }
  }, [activeTabIdx, currentContent?.mediaUrl, playbackRate]);

  const toggleAudioPlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setAudioLoadError(true));
    }
  };

  const handleAudioSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    setAudioCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleReplay10 = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
    }
  };

  const handleAudioVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = Number(e.target.value);
    setAudioVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  const cyclePlaybackRate = () => {
    const rates = [0.75, 1, 1.25, 1.5];
    const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    setPlaybackRate(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
    }
  };

  const formatAudioTime = (secs: number) => {
    if (!secs || isNaN(secs)) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Sub-header: Recording Tabs */}
      <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-md mr-2">
            {youtubeVideoId ? <Video className="w-3.5 h-3.5" /> : <Headphones className="w-3.5 h-3.5" />}
            <span>{youtubeVideoId ? 'YouTube Listening' : 'Listening Exam'}</span>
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
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {content.title || `Recording ${idx + 1}`}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500 italic">
          Transcript (bản ghi lời thoại) sẽ được mở khóa sau khi nộp bài
        </span>
      </div>

      {/* Main Layout: YouTube Embed (Left) + Questions (Mid) + Sidebar (Right) OR strict 8:2 Audio Listening */}
      <div className="flex-1 flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
        {youtubeVideoId ? (
          /* YOUTUBE LISTENING MODE: Video on Left (45%), Questions in Middle (35%), Sidebar on Right (20%) */
          <>
            <div className="lg:w-[45%] p-6 sm:p-8 bg-slate-900 text-white flex flex-col justify-center overflow-y-auto max-h-[calc(100vh-120px)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <Video className="w-4 h-4 text-rose-500" />
                    <span>{currentContent?.title || 'Video Listening'}</span>
                  </h3>
                  <span className="text-[11px] text-slate-400 bg-slate-800 px-2.5 py-1 rounded-md">
                    Nghe trực tiếp từ YouTube
                  </span>
                </div>

                <div className="aspect-video w-full rounded-2xl overflow-hidden border border-slate-700 shadow-2xl bg-black">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${youtubeVideoId}?rel=0`}
                    title={currentContent?.title || 'YouTube Video'}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Hãy xem và nghe nội dung video để trả lời các câu hỏi trắc nghiệm bên phải. Bản chép lời (Transcript) sẽ hiển thị để đối chiếu sau khi bạn nộp bài.
                </p>
              </div>
            </div>

            <div className="lg:w-[35%] p-6 sm:p-8 overflow-y-auto max-h-[calc(100vh-120px)] bg-slate-50/40">
              <div className="space-y-8">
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
          </>
        ) : (
          /* STANDARD LISTENING MODE: 80% Audio + Questions (NO transcript on left!), 20% Right Sidebar */
          <div className="lg:w-[80%] flex flex-col overflow-hidden bg-slate-50/40 max-h-[calc(100vh-120px)]">
            {/* Audio Player Bar */}
            <div className="bg-white border-b border-slate-200 px-6 py-3 flex flex-wrap items-center gap-4 shrink-0">
              {currentContent?.mediaUrl && (
                <audio
                  ref={audioRef}
                  src={currentContent.mediaUrl}
                  preload="metadata"
                  onTimeUpdate={() =>
                    audioRef.current && setAudioCurrentTime(audioRef.current.currentTime)
                  }
                  onLoadedMetadata={() =>
                    audioRef.current && setAudioDuration(audioRef.current.duration || 0)
                  }
                  onEnded={() => setIsPlaying(false)}
                  onError={() => setAudioLoadError(true)}
                />
              )}

              <button
                type="button"
                onClick={toggleAudioPlay}
                disabled={!currentContent?.mediaUrl}
                className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 disabled:opacity-40 transition cursor-pointer shrink-0"
                title={isPlaying ? 'Tạm dừng' : 'Phát audio'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={handleReplay10}
                disabled={!currentContent?.mediaUrl}
                className="px-2 py-1 rounded border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1 cursor-pointer disabled:opacity-40"
                title="Tua lại 10 giây"
              >
                <RotateCcw className="w-3.5 h-3.5" /> -10s
              </button>

              <input
                type="range"
                min={0}
                max={audioDuration || 100}
                value={audioCurrentTime}
                onChange={handleAudioSeek}
                disabled={!currentContent?.mediaUrl}
                className="flex-1 min-w-[140px] h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />

              <span className="text-xs font-mono text-slate-600 shrink-0">
                {formatAudioTime(audioCurrentTime)} / {formatAudioTime(audioDuration)}
              </span>

              <div className="flex items-center gap-2 text-slate-500">
                <Volume2 className="w-4 h-4" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioVolume}
                  onChange={handleAudioVolumeChange}
                  className="w-20 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              <button
                type="button"
                onClick={cyclePlaybackRate}
                className="px-2.5 py-1 rounded border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                title="Thay đổi tốc độ phát"
              >
                {playbackRate}x
              </button>

              {audioLoadError && (
                <span className="text-[11px] text-amber-600 font-medium">
                  (Audio mẫu không khả dụng từ URL: {currentContent?.mediaUrl})
                </span>
              )}
            </div>

            {/* 80% Listening Question Sheet (Spacious, NO Transcript!) */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-10">
              <div className="max-w-3xl mx-auto space-y-8 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {currentContent?.title || `Recording ${activeTabIdx + 1}`}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Lắng nghe đoạn hội thoại và chọn đáp án đúng cho các câu hỏi dưới đây.
                    </p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-teal-50 text-teal-700 border border-teal-200">
                    {currentQuestions.length} câu hỏi
                  </span>
                </div>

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
                    Chưa có câu hỏi nào trong phần nghe này.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Right Panel: 20% Sticky Sidebar */}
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
          defaultGroupPrefix="Recording"
          widthClass="lg:w-[20%]"
        />
      </div>
    </div>
  );
}
