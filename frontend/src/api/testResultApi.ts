import apiClient from './client';
import type { TestResultResponse, TestResultDetailResponse } from '@/types/testResult';
import type { PageResponse } from '@/types/common';

export const testResultApi = {
  getTestResultSummary: (testId: string, resultId: string, accountId: string): Promise<TestResultResponse> =>
    apiClient
      .get<TestResultResponse>(`/api/v1/tests/${testId}/results/${resultId}`, {
        params: { accountId },
      })
      .then(response => response.data),

  getTestResultDetail: (testId: string, resultId: string, accountId: string): Promise<TestResultDetailResponse> =>
    apiClient
      .get<TestResultDetailResponse>(`/api/v1/tests/${testId}/results/${resultId}/details`, {
        params: { accountId },
      })
      .then(response => response.data),

  getMyTestResults: (
    accountId: string,
    page = 0,
    size = 10,
    testId?: string,
    fromDate?: string,
    toDate?: string
  ): Promise<PageResponse<TestResultResponse>> =>
    apiClient
      .get<PageResponse<TestResultResponse>>('/api/v1/accounts/me/results', {
        params: { accountId, page, size, testId, fromDate, toDate },
      })
      .then(response => response.data),

  getMyTestResultById: (resultId: string, accountId: string): Promise<TestResultDetailResponse> =>
    apiClient
      .get<TestResultDetailResponse>(`/api/v1/accounts/me/results/${resultId}`, {
        params: { accountId },
      })
      .then(response => response.data),

  getTestResultsForAdmin: (testId: string, page = 0, size = 10): Promise<PageResponse<TestResultResponse>> =>
    apiClient
      .get<PageResponse<TestResultResponse>>(`/api/v1/admin/tests/${testId}/results`, {
        params: { page, size },
      })
      .then(response => response.data),
};
