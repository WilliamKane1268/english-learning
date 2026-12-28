import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { testApi } from '@/api/testApi';
import type { SkillType, TestLevel, AccessLevel, QuestionType } from '@/types/test';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Layers,
  HelpCircle,
  FileText,
  Volume2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Button from '@/components/common/Button';

interface DraftOption {
  optionContent: string;
  isCorrect: boolean;
}

interface DraftQuestion {
  questionContent: string;
  orderIndex: number;
  correctAnswerText: string; // for OPEN_ENDED, TRUE_FALSE_NOT_GIVEN, FILL_IN_THE_BLANK
  options: DraftOption[]; // for MULTIPLE_CHOICE
}

interface DraftContent {
  title: string;
  orderIndex: number;
  questionType: QuestionType;
  passageContent: string;
  mediaUrl: string;
  questions: DraftQuestion[];
}

export default function AdminCreateTestPage() {
  const navigate = useNavigate();

  // Test General Info
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillType, setSkillType] = useState<SkillType>('READING');
  const [accessLevel, setAccessLevel] = useState<AccessLevel>('FREE');
  const [durationMinutes, setDurationMinutes] = useState<number>(40);
  const [testLevel, setTestLevel] = useState<TestLevel>('B2');

  // Test Contents (Passages / Sections)
  const [contents, setContents] = useState<DraftContent[]>([
    {
      title: 'Passage 1',
      orderIndex: 1,
      questionType: 'MULTIPLE_CHOICE',
      passageContent: '',
      mediaUrl: '',
      questions: [
        {
          questionContent: '',
          orderIndex: 1,
          correctAnswerText: '',
          options: [
            { optionContent: '', isCorrect: true },
            { optionContent: '', isCorrect: false },
            { optionContent: '', isCorrect: false },
            { optionContent: '', isCorrect: false },
          ],
        },
      ],
    },
  ]);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Content Operations
  const handleAddContent = () => {
    const nextIndex = contents.length + 1;
    setContents([
      ...contents,
      {
        title: skillType === 'LISTENING' ? `Section ${nextIndex}` : `Passage ${nextIndex}`,
        orderIndex: nextIndex,
        questionType: 'MULTIPLE_CHOICE',
        passageContent: '',
        mediaUrl: '',
        questions: [
          {
            questionContent: '',
            orderIndex: 1,
            correctAnswerText: '',
            options: [
              { optionContent: '', isCorrect: true },
              { optionContent: '', isCorrect: false },
              { optionContent: '', isCorrect: false },
              { optionContent: '', isCorrect: false },
            ],
          },
        ],
      },
    ]);
  };

  const handleRemoveContent = (cIdx: number) => {
    if (contents.length <= 1) {
      alert('Đề thi phải có ít nhất 1 phần thi (Passage/Section)!');
      return;
    }
    const updated = contents.filter((_, idx) => idx !== cIdx).map((c, i) => ({ ...c, orderIndex: i + 1 }));
    setContents(updated);
  };

  const handleUpdateContent = (cIdx: number, field: keyof DraftContent, value: unknown) => {
    const updated = [...contents];
    updated[cIdx] = { ...updated[cIdx], [field]: value };
    setContents(updated);
  };

  // Question Operations
  const handleAddQuestion = (cIdx: number) => {
    const updated = [...contents];
    const qList = updated[cIdx].questions;
    const nextQIndex = qList.length + 1;
    qList.push({
      questionContent: '',
      orderIndex: nextQIndex,
      correctAnswerText: updated[cIdx].questionType === 'TRUE_FALSE_NOT_GIVEN' ? 'TRUE' : '',
      options: [
        { optionContent: '', isCorrect: true },
        { optionContent: '', isCorrect: false },
        { optionContent: '', isCorrect: false },
        { optionContent: '', isCorrect: false },
      ],
    });
    setContents(updated);
  };

  const handleRemoveQuestion = (cIdx: number, qIdx: number) => {
    const updated = [...contents];
    if (updated[cIdx].questions.length <= 1) {
      alert('Mỗi phần thi cần ít nhất 1 câu hỏi!');
      return;
    }
    updated[cIdx].questions = updated[cIdx].questions
      .filter((_, idx) => idx !== qIdx)
      .map((q, i) => ({ ...q, orderIndex: i + 1 }));
    setContents(updated);
  };

  const handleUpdateQuestion = (
    cIdx: number,
    qIdx: number,
    field: keyof DraftQuestion,
    value: unknown
  ) => {
    const updated = [...contents];
    updated[cIdx].questions[qIdx] = {
      ...updated[cIdx].questions[qIdx],
      [field]: value,
    };
    setContents(updated);
  };

  // Option Operations for MULTIPLE_CHOICE
  const handleOptionChange = (cIdx: number, qIdx: number, optIdx: number, text: string) => {
    const updated = [...contents];
    updated[cIdx].questions[qIdx].options[optIdx].optionContent = text;
    setContents(updated);
  };

  const handleSetCorrectOption = (cIdx: number, qIdx: number, optIdx: number) => {
    const updated = [...contents];
    updated[cIdx].questions[qIdx].options = updated[cIdx].questions[qIdx].options.map(
      (opt, idx) => ({
        ...opt,
        isCorrect: idx === optIdx,
      })
    );
    setContents(updated);
  };

  const handleAddOption = (cIdx: number, qIdx: number) => {
    const updated = [...contents];
    updated[cIdx].questions[qIdx].options.push({
      optionContent: '',
      isCorrect: false,
    });
    setContents(updated);
  };

  const handleRemoveOption = (cIdx: number, qIdx: number, optIdx: number) => {
    const updated = [...contents];
    const opts = updated[cIdx].questions[qIdx].options;
    if (opts.length <= 2) {
      alert('Câu hỏi trắc nghiệm cần ít nhất 2 phương án!');
      return;
    }
    const wasCorrect = opts[optIdx].isCorrect;
    const filtered = opts.filter((_, idx) => idx !== optIdx);
    if (wasCorrect && filtered.length > 0) {
      filtered[0].isCorrect = true;
    }
    updated[cIdx].questions[qIdx].options = filtered;
    setContents(updated);
  };

  // Form Submission
  const handleSubmitAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validation
    if (!title.trim()) {
      setErrorMsg('Vui lòng nhập tiêu đề bài thi!');
      return;
    }

    for (let c = 0; c < contents.length; c++) {
      const cnt = contents[c];
      if (!cnt.title.trim()) {
        setErrorMsg(`Phần thi thứ ${c + 1} chưa có tiêu đề!`);
        return;
      }
      for (let q = 0; q < cnt.questions.length; q++) {
        const qst = cnt.questions[q];
        if (!qst.questionContent.trim()) {
          setErrorMsg(`Câu hỏi số ${q + 1} trong "${cnt.title}" chưa có nội dung!`);
          return;
        }
        if (cnt.questionType === 'MULTIPLE_CHOICE') {
          for (let o = 0; o < qst.options.length; o++) {
            if (!qst.options[o].optionContent.trim()) {
              setErrorMsg(
                `Phương án ${String.fromCharCode(65 + o)} của câu hỏi ${q + 1} trong "${cnt.title}" chưa có nội dung!`
              );
              return;
            }
          }
        }
      }
    }

    setSaving(true);
    try {
      // Step 1: Create Test
      const createdTest = await testApi.createTest({
        title: title.trim(),
        description: description.trim(),
        skillType,
        accessLevel,
        durationMinutes: Number(durationMinutes) || 40,
        testLevel,
      });

      const testId = createdTest.id;

      // Step 2: Loop contents and create sequentially
      for (const cnt of contents) {
        const createdContent = await testApi.addContentToTest(testId, {
          title: cnt.title.trim(),
          orderIndex: cnt.orderIndex,
          questionType: cnt.questionType,
          passageContent: cnt.passageContent.trim() || undefined,
          mediaUrl: cnt.mediaUrl.trim() || undefined,
        });

        const contentId = createdContent.id;

        // Step 3: Loop questions under this content
        for (const qst of cnt.questions) {
          if (cnt.questionType === 'MULTIPLE_CHOICE') {
            // First create question without correctAnswer
            const createdQ = await testApi.createQuestion(contentId, {
              questionContent: qst.questionContent.trim(),
              correctAnswer: '',
              orderIndex: qst.orderIndex,
            });

            // Create options
            let correctOptionId = '';
            for (let oIdx = 0; oIdx < qst.options.length; oIdx++) {
              const opt = qst.options[oIdx];
              const createdOpt = await testApi.addOption(createdQ.id, {
                optionContent: opt.optionContent.trim(),
                orderIndex: oIdx + 1,
              });
              if (opt.isCorrect) {
                correctOptionId = createdOpt.id;
              }
            }

            // Update question with the correct option ID
            if (correctOptionId) {
              await testApi.updateQuestion(createdQ.id, {
                questionContent: qst.questionContent.trim(),
                correctAnswer: correctOptionId,
                orderIndex: qst.orderIndex,
              });
            }
          } else {
            // Other types (TRUE_FALSE_NOT_GIVEN, OPEN_ENDED, FILL_IN_THE_BLANK)
            await testApi.createQuestion(contentId, {
              questionContent: qst.questionContent.trim(),
              correctAnswer: qst.correctAnswerText.trim() || '',
              orderIndex: qst.orderIndex,
            });
          }
        }
      }

      alert('Tạo bài thi hoàn chỉnh thành công!');
      navigate('/admin/tests');
    } catch (err: unknown) {
      console.error('Failed to create complete test:', err);
      const apiErr = err as { response?: { data?: { message?: string } }; message?: string };
      setErrorMsg(
        apiErr?.response?.data?.message ||
          apiErr?.message ||
          'Lỗi khi lưu bài thi. Vui lòng kiểm tra quyền Admin hoặc dữ liệu nhập!'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 text-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <button
            type="button"
            onClick={() => navigate('/admin/tests')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại danh sách đề thi
          </button>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            Tạo Đề Thi Mới (All-in-One)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Nhập toàn bộ thông tin đề thi, các phần thi (Passage/Section), câu hỏi và đáp án trong cùng 1 trang duy nhất.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-500" />
          <div className="flex-1 font-medium">{errorMsg}</div>
        </div>
      )}

      <form onSubmit={handleSubmitAll} className="space-y-8">
        {/* Section 1: Test Metadata */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">1. Thông tin chung của Đề thi</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Tiêu đề Đề thi <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Cambridge IELTS 19 Academic - Reading Test 1"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Mô tả đề thi
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Giới thiệu nội dung, chủ đề hoặc mục tiêu bài thi..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Kỹ năng (Skill Type)
              </label>
              <select
                value={skillType}
                onChange={(e) => setSkillType(e.target.value as SkillType)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
              >
                <option value="READING">READING (Đọc hiểu)</option>
                <option value="LISTENING">LISTENING (Nghe)</option>
                <option value="WRITING">WRITING (Viết)</option>
                <option value="SPEAKING">SPEAKING (Nói)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Trình độ (Test Level)
              </label>
              <select
                value={testLevel}
                onChange={(e) => setTestLevel(e.target.value as TestLevel)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
              >
                <option value="A1">A1 - Sơ cấp</option>
                <option value="A2">A2 - Tiền trung cấp</option>
                <option value="B1">B1 - Trung cấp</option>
                <option value="B2">B2 - Hậu trung cấp</option>
                <option value="C1">C1 - Cao cấp</option>
                <option value="C2">C2 - Thành thạo</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Thời lượng làm bài (phút)
              </label>
              <input
                type="number"
                min={5}
                max={180}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Phân quyền truy cập
              </label>
              <select
                value={accessLevel}
                onChange={(e) => setAccessLevel(e.target.value as AccessLevel)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
              >
                <option value="FREE">Miễn phí (FREE)</option>
                <option value="VIP">Hội viên VIP (VIP only)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Test Contents & Questions */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                2. Các phần thi & Câu hỏi ({contents.length} phần)
              </h2>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddContent}
            >
              <Plus className="w-4 h-4 mr-1.5" /> Thêm Phần thi / Passage mới
            </Button>
          </div>

          {contents.map((cnt, cIdx) => (
            <div
              key={cIdx}
              className="bg-white dark:bg-slate-900 rounded-2xl border-2 border-indigo-100 dark:border-slate-800 shadow-sm overflow-hidden"
            >
              {/* Content Card Header */}
              <div className="bg-indigo-50/70 dark:bg-slate-800/80 p-5 border-b border-indigo-100 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-black flex items-center justify-center text-sm shadow">
                    #{cnt.orderIndex}
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-base">
                      {cnt.title || `Phần thi #${cnt.orderIndex}`}
                    </h3>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 text-indigo-700 dark:text-indigo-300">
                      Dạng: {cnt.questionType}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRemoveContent(cIdx)}
                    className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-100 dark:hover:bg-rose-950/50 rounded-lg transition cursor-pointer"
                    title="Xóa phần thi này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Content Form Fields */}
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Tiêu đề phần thi <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={cnt.title}
                      onChange={(e) => handleUpdateContent(cIdx, 'title', e.target.value)}
                      placeholder="VD: Passage 1 - The History of Glass"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Dạng câu hỏi của phần này
                    </label>
                    <select
                      value={cnt.questionType}
                      onChange={(e) =>
                        handleUpdateContent(cIdx, 'questionType', e.target.value as QuestionType)
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
                    >
                      <option value="MULTIPLE_CHOICE">Trắc nghiệm nhiều lựa chọn (MULTIPLE_CHOICE)</option>
                      <option value="TRUE_FALSE_NOT_GIVEN">True / False / Not Given (hoặc Yes/No)</option>
                      <option value="FILL_IN_THE_BLANK">Điền từ vào chỗ trống (FILL_IN_THE_BLANK)</option>
                      <option value="MATCHING_HEADING">Nối tiêu đề / Thông tin (MATCHING_HEADING)</option>
                      <option value="OPEN_ENDED">Câu hỏi tự luận / Speaking (OPEN_ENDED)</option>
                    </select>
                  </div>

                  {skillType === 'LISTENING' && (
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Volume2 className="w-4 h-4 text-indigo-500" />
                        URL File âm thanh (Audio URL)
                      </label>
                      <input
                        type="url"
                        value={cnt.mediaUrl}
                        onChange={(e) => handleUpdateContent(cIdx, 'mediaUrl', e.target.value)}
                        placeholder="https://example.com/audio/section1.mp3"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                      />
                    </div>
                  )}

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Bài đọc / Nội dung đoạn văn (Passage Content)
                    </label>
                    <textarea
                      rows={5}
                      value={cnt.passageContent}
                      onChange={(e) => handleUpdateContent(cIdx, 'passageContent', e.target.value)}
                      placeholder="Dán toàn bộ văn bản đọc hiểu (cho Reading) hoặc bản ghi lời thoại / hướng dẫn (cho Listening/Writing/Speaking)..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-serif leading-relaxed"
                    />
                  </div>
                </div>

                {/* Question List inside this Content */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-indigo-500" />
                      Danh sách câu hỏi của {cnt.title} ({cnt.questions.length} câu)
                    </h4>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleAddQuestion(cIdx)}
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Thêm câu hỏi
                    </Button>
                  </div>

                  {cnt.questions.map((qst, qIdx) => (
                    <div
                      key={qIdx}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center">
                            {qst.orderIndex}
                          </span>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            Câu hỏi #{qst.orderIndex}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(cIdx, qIdx)}
                          className="text-slate-400 hover:text-rose-500 transition p-1 cursor-pointer"
                          title="Xóa câu hỏi này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div>
                        <input
                          type="text"
                          required
                          value={qst.questionContent}
                          onChange={(e) =>
                            handleUpdateQuestion(cIdx, qIdx, 'questionContent', e.target.value)
                          }
                          placeholder={`Nội dung câu hỏi ${qst.orderIndex}...`}
                          className="w-full px-3.5 py-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                        />
                      </div>

                      {/* Options or Answer depending on questionType */}
                      {cnt.questionType === 'MULTIPLE_CHOICE' ? (
                        <div className="space-y-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700">
                          <div className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center justify-between">
                            <span>Phương án lựa chọn (Click tròn để chọn đáp án đúng):</span>
                            <button
                              type="button"
                              onClick={() => handleAddOption(cIdx, qIdx)}
                              className="text-indigo-600 dark:text-indigo-400 hover:underline text-xs flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> Thêm phương án
                            </button>
                          </div>

                          {qst.options.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSetCorrectOption(cIdx, qIdx, optIdx)}
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition border cursor-pointer ${
                                  opt.isCorrect
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow'
                                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700 hover:border-slate-400'
                                }`}
                                title={opt.isCorrect ? 'Đáp án đúng' : 'Nhấp để chọn làm đáp án đúng'}
                              >
                                {String.fromCharCode(65 + optIdx)}
                              </button>

                              <input
                                type="text"
                                required
                                value={opt.optionContent}
                                onChange={(e) =>
                                  handleOptionChange(cIdx, qIdx, optIdx, e.target.value)
                                }
                                placeholder={`Nội dung phương án ${String.fromCharCode(65 + optIdx)}`}
                                className={`flex-1 px-3 py-1.5 rounded-lg text-sm border text-slate-900 dark:text-slate-100 placeholder:text-slate-400 ${
                                  opt.isCorrect
                                    ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30'
                                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                                } focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                              />

                              {opt.isCorrect && (
                                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Đúng
                                </span>
                              )}

                              <button
                                type="button"
                                onClick={() => handleRemoveOption(cIdx, qIdx, optIdx)}
                                className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                                title="Xóa phương án này"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : cnt.questionType === 'TRUE_FALSE_NOT_GIVEN' ? (
                        <div className="flex items-center gap-4 mt-2">
                          <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Đáp án đúng:</label>
                          {['TRUE', 'FALSE', 'NOT GIVEN'].map((val) => (
                            <label
                              key={val}
                              className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-slate-700 dark:text-slate-300"
                            >
                              <input
                                type="radio"
                                name={`tf_${cIdx}_${qIdx}`}
                                value={val}
                                checked={qst.correctAnswerText === val}
                                onChange={(e) =>
                                  handleUpdateQuestion(cIdx, qIdx, 'correctAnswerText', e.target.value)
                                }
                                className="text-indigo-600"
                              />
                              {val}
                            </label>
                          ))}
                        </div>
                      ) : (
                        <div className="mt-2">
                          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                            Đáp án chính xác (Text đáp án hoặc từ cần điền):
                          </label>
                          <input
                            type="text"
                            value={qst.correctAnswerText}
                            onChange={(e) =>
                              handleUpdateQuestion(cIdx, qIdx, 'correctAnswerText', e.target.value)
                            }
                            placeholder="Nhập từ chính xác (VD: technology, 120, A...)"
                            className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate('/admin/tests')}
            disabled={saving}
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={saving}
          >
            <Save className="w-5 h-5 mr-1.5" /> Lưu toàn bộ đề thi & câu hỏi
          </Button>
        </div>
      </form>
    </div>
  );
}
