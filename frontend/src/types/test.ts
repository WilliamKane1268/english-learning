export type SkillType = 'LISTENING' | 'READING' | 'SPEAKING' | 'WRITING';
export type AccessLevel = 'FREE' | 'VIP';
export type TestLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type QuestionType =
  | 'MULTIPLE_CHOICE'
  | 'MATCHING_HEADING'
  | 'TRUE_FALSE_NOT_GIVEN'
  | 'FILL_IN_THE_BLANK'
  | 'OPEN_ENDED';

export interface TestSummaryResponse {
  id: string;
  title: string;
  skillType: SkillType;
  accessLevel: AccessLevel;
  durationMinutes: number;
  testLevel: TestLevel;
}

export interface TestResponse {
  id: string;
  title: string;
  description: string | null;
  skillType: SkillType;
  accessLevel: AccessLevel;
  durationMinutes: number;
  testLevel: TestLevel;
  createdAt: string;
  updatedAt: string;
}

export interface TestCreateRequest {
  title: string;
  description?: string;
  skillType: SkillType;
  accessLevel: AccessLevel;
  durationMinutes: number;
  testLevel: TestLevel;
}

export interface TestUpdateRequest {
  title: string;
  description?: string;
  skillType: SkillType;
  accessLevel: AccessLevel;
  durationMinutes: number;
  testLevel: TestLevel;
}

export interface TestFilterRequest {
  skillType?: SkillType;
  testLevel?: TestLevel;
  accessLevel?: AccessLevel;
  keyword?: string;
}

export interface TestContentResponse {
  id: string;
  title: string;
  orderIndex: number;
  questionType: QuestionType | null;
  mediaUrl: string | null;
  passageContent: string | null;
}

export interface TestContentCreateRequest {
  title: string;
  orderIndex: number;
  questionType?: QuestionType;
  mediaUrl?: string;
  passageContent?: string;
}

export interface TestContentUpdateRequest {
  title: string;
  orderIndex: number;
  questionType?: QuestionType;
  mediaUrl?: string;
  passageContent?: string;
}

export interface QuestionResponseWithoutAnswer {
  id: string;
  questionContent: string;
  orderIndex: number;
}

export interface QuestionResponseWithAnswer {
  id: string;
  questionContent: string;
  correctAnswer: string;
  orderIndex: number;
}

export interface QuestionCreateRequest {
  questionContent: string;
  correctAnswer: string;
  orderIndex: number;
}

export interface QuestionUpdateRequest {
  questionContent: string;
  correctAnswer: string;
  orderIndex: number;
}

export interface QuestionOptionResponse {
  id: string;
  optionContent: string;
  orderIndex: number;
}

export interface QuestionOptionCreateRequest {
  optionContent: string;
  orderIndex: number;
}

export interface QuestionOptionUpdateRequest {
  optionContent: string;
  orderIndex: number;
}

export interface QuestionForAttemptResponse {
  questionId: string;
  questionContent: string;
  questionType: QuestionType;
  options: QuestionOptionResponse[];
  orderIndex: number;
}

export interface TestAttemptResponse {
  resultId: string;
  testId: string;
  title: string;
  durationMinutes: number;
  startedAt: string;
  userAnswers: QuestionForAttemptResponse[];
}
