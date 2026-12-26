export type TestResultStatus = 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED';

export interface TestResultResponse {
  resultId: string;
  testId: string;
  title: string;
  score: number | null;
  correctAnswers: number;
  totalQuestions: number;
  status: TestResultStatus;
  startedAt: string;
  completedAt: string | null;
  accountId?: string;
  accountName?: string;
  accountEmail?: string;
}

export interface QuestionResultDetailResponse {
  questionId: string;
  questionContent: string;
  questionType: string;
  options: Array<{
    id: string;
    optionContent: string;
    orderIndex: number;
  }>;
  userAnswer: string | null;
  correctAnswer: string;
  correct: boolean;
  orderIndex: number;
}

export interface TestResultDetailResponse {
  resultId: string;
  title: string;
  score: number | null;
  correctAnswers: number;
  totalQuestions: number;
  status: TestResultStatus;
  startedAt: string;
  completedAt: string | null;
  questions: QuestionResultDetailResponse[];
}

export interface TestHistoryResponse {
  resultId: string;
  testId: string;
  title: string;
  score: number | null;
  correctAnswers: number;
  totalQuestions: number;
  status: TestResultStatus;
  startedAt: string;
  completedAt: string | null;
}

export interface SubmitAnswerRequest {
  questionId: string;
  userAnswer: string;
}

export interface SubmitTestRequest {
  answers: SubmitAnswerRequest[];
}

export interface UserAnswerResponse {
  questionId: string;
  userAnswer: string;
  correct: boolean | null;
}
