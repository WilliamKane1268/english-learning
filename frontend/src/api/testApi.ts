import apiClient from './client';
import type {
  TestSummaryResponse,
  TestResponse,
  TestCreateRequest,
  TestUpdateRequest,
  TestFilterRequest,
  TestContentResponse,
  TestContentCreateRequest,
  TestContentUpdateRequest,
  QuestionResponseWithoutAnswer,
  QuestionResponseWithAnswer,
  QuestionCreateRequest,
  QuestionUpdateRequest,
  QuestionOptionResponse,
  QuestionOptionCreateRequest,
  QuestionOptionUpdateRequest,
} from '@/types/test';
import type { PageResponse } from '@/types/common';

export const testApi = {
  // Test APIs (User & Admin)
  getAllTests: (page = 0, size = 9): Promise<PageResponse<TestSummaryResponse>> =>
    apiClient.get<PageResponse<TestSummaryResponse>>('/api/v1/tests', { params: { page, size } }).then(r => r.data),

  getTestById: (testId: string): Promise<TestResponse> =>
    apiClient.get<TestResponse>(`/api/v1/tests/${testId}`).then(r => r.data),

  filterTests: (filterRequest: TestFilterRequest, page = 0, size = 9): Promise<PageResponse<TestSummaryResponse>> =>
    apiClient.get<PageResponse<TestSummaryResponse>>('/api/v1/tests/filter', {
      params: { ...filterRequest, page, size },
    }).then(r => r.data),

  searchTests: (keyword: string, page = 0, size = 9): Promise<PageResponse<TestSummaryResponse>> =>
    apiClient.get<PageResponse<TestSummaryResponse>>('/api/v1/tests/search', {
      params: { keyword, page, size },
    }).then(r => r.data),

  createTest: (createRequest: TestCreateRequest): Promise<TestResponse> =>
    apiClient.post<TestResponse>('/api/v1/admin/tests', createRequest).then(r => r.data),

  updateTest: (testId: string, updateRequest: TestUpdateRequest): Promise<TestResponse> =>
    apiClient.put<TestResponse>(`/api/v1/admin/tests/${testId}`, updateRequest).then(r => r.data),

  deleteTest: (testId: string): Promise<void> =>
    apiClient.delete(`/api/v1/admin/tests/${testId}`).then(r => r.data),

  // TestContent APIs
  getContentsByTestId: (testId: string): Promise<TestContentResponse[]> =>
    apiClient.get<TestContentResponse[]>(`/api/v1/tests/${testId}/contents`).then(r => r.data),

  addContentToTest: (testId: string, req: TestContentCreateRequest): Promise<TestContentResponse> =>
    apiClient.post<TestContentResponse>(`/api/v1/tests/${testId}/contents`, req).then(r => r.data),

  updateTestContent: (contentId: string, req: TestContentUpdateRequest): Promise<TestContentResponse> =>
    apiClient.put<TestContentResponse>(`/api/v1/contents/${contentId}`, req).then(r => r.data),

  deleteTestContent: (contentId: string): Promise<void> =>
    apiClient.delete(`/api/v1/contents/${contentId}`).then(r => r.data),

  // Question APIs
  getQuestionsByContentId: (contentId: string): Promise<QuestionResponseWithoutAnswer[]> =>
    apiClient.get<QuestionResponseWithoutAnswer[]>(`/api/v1/contents/${contentId}/questions`).then(r => r.data),

  getQuestionById: (questionId: string): Promise<QuestionResponseWithAnswer> =>
    apiClient.get<QuestionResponseWithAnswer>(`/api/v1/questions/${questionId}`).then(r => r.data),

  createQuestion: (contentId: string, req: QuestionCreateRequest): Promise<QuestionResponseWithAnswer> =>
    apiClient.post<QuestionResponseWithAnswer>(`/api/v1/contents/${contentId}/questions`, req).then(r => r.data),

  updateQuestion: (questionId: string, req: QuestionUpdateRequest): Promise<QuestionResponseWithAnswer> =>
    apiClient.put<QuestionResponseWithAnswer>(`/api/v1/admin/questions/${questionId}`, req).then(r => r.data),

  deleteQuestion: (questionId: string): Promise<void> =>
    apiClient.delete(`/api/v1/admin/questions/${questionId}`).then(r => r.data),

  reorderQuestions: (contentId: string, questionIds: string[]): Promise<void> =>
    apiClient.put(`/api/v1/contents/${contentId}/questions/reorder`, questionIds).then(r => r.data),

  // Question Option APIs
  getOptionsByQuestionId: (questionId: string): Promise<QuestionOptionResponse[]> =>
    apiClient.get<QuestionOptionResponse[]>(`/api/v1/admin/questions/${questionId}/options`).then(r => r.data),

  addOption: (questionId: string, req: QuestionOptionCreateRequest): Promise<QuestionOptionResponse> =>
    apiClient.post<QuestionOptionResponse>(`/api/v1/admin/questions/${questionId}/options`, req).then(r => r.data),

  updateOption: (optionId: string, req: QuestionOptionUpdateRequest): Promise<QuestionOptionResponse> =>
    apiClient.put<QuestionOptionResponse>(`/api/v1/admin/options/${optionId}`, req).then(r => r.data),

  deleteOption: (optionId: string): Promise<void> =>
    apiClient.delete(`/api/v1/admin/options/${optionId}`).then(r => r.data),

  // Aliases for brevity
  getAll(page = 0, size = 9) { return this.getAllTests(page, size); },
  getById(testId: string) { return this.getTestById(testId); },
  filter(filterRequest: TestFilterRequest, page = 0, size = 9) { return this.filterTests(filterRequest, page, size); },
  search(keyword: string, page = 0, size = 9) { return this.searchTests(keyword, page, size); },
  create(data: TestCreateRequest) { return this.createTest(data); },
  update(testId: string, data: TestUpdateRequest) { return this.updateTest(testId, data); },
  delete(testId: string) { return this.deleteTest(testId); },
  getContents(testId: string) { return this.getContentsByTestId(testId); },
};
