import apiClient from './client';
import type {
  TestSummaryResponse,
  TestResponse,
  TestCreateRequest,
  TestUpdateRequest,
  TestFilterRequest,
  TestContentResponse,
} from '@/types/test';
import type { PageResponse } from '@/types/common';

export const testApi = {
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

  getContentsByTestId: (testId: string): Promise<TestContentResponse[]> =>
    apiClient.get<TestContentResponse[]>(`/api/v1/tests/contents/${testId}`).then(r => r.data),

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
