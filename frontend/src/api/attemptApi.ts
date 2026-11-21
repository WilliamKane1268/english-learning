import { testAttemptApi } from './testAttemptApi';
import { testResultApi } from './testResultApi';

export const attemptApi = {
  ...testAttemptApi,
  start: testAttemptApi.startTestAttempt,
  getAttempt: testAttemptApi.getTestAttempt,
  saveAnswers: testAttemptApi.saveTestAnswers,
  submit: testAttemptApi.submitTestAttempt,
  ...testResultApi,
  getResultSummary: testResultApi.getTestResultSummary,
  getResultDetail: testResultApi.getTestResultDetail,
  getMyResults: testResultApi.getMyTestResults,
  getResultById: testResultApi.getMyTestResultById,
};

export { testAttemptApi, testResultApi };
