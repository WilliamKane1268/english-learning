import apiClient from './client';
import type { TestAttemptResponse } from '@/types/test';
import type { TestResultResponse, SubmitTestRequest, UserAnswerResponse } from '@/types/testResult';

export const testAttemptApi = {
  startTestAttempt: (testId: string, accountId: string): Promise<TestAttemptResponse> =>
    apiClient
      .post<TestAttemptResponse>(`/api/v1/tests/${testId}/attempts`, null, {
        params: { accountId },
      })
      .then(response => response.data),

  getTestAttempt: (testId: string, resultId: string, accountId: string): Promise<TestAttemptResponse> =>
    apiClient
      .get<TestAttemptResponse>(`/api/v1/tests/${testId}/attempts/${resultId}`, {
        params: { accountId },
      })
      .then(response => response.data),

  saveTestAnswers: (
    testId: string,
    resultId: string,
    accountId: string,
    submitRequest: SubmitTestRequest
  ): Promise<UserAnswerResponse[]> =>
    apiClient
      .put<UserAnswerResponse[]>(`/api/v1/tests/${testId}/attempts/${resultId}/answers`, {
        answers: submitRequest?.answers ?? [],
      }, {
        params: { accountId },
      })
      .then(response => response.data),

  submitTestAttempt: (
    testId: string,
    resultId: string,
    accountId: string,
    submitRequest?: SubmitTestRequest
  ): Promise<TestResultResponse> =>
    apiClient
      .post<TestResultResponse>(`/api/v1/tests/${testId}/attempts/${resultId}/submit`, {
        answers: submitRequest?.answers ?? [],
      }, {
        params: { accountId },
      })
      .then(response => response.data),
};
