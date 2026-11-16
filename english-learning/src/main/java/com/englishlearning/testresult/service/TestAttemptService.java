package com.englishlearning.testresult.service;

import com.englishlearning.testresult.dto.request.SubmitTestRequest;
import com.englishlearning.testresult.dto.response.TestAttemptResponse;
import com.englishlearning.testresult.entity.TestResult;
import com.englishlearning.useranswer.dto.request.SubmitAnswerRequest;
import com.englishlearning.useranswer.dto.response.UserAnswerResponse;

import java.util.List;
import java.util.UUID;

public interface TestAttemptService {
    boolean existTestById(UUID testId);
    boolean accountIsExisteAndActive(UUID accountId);
    boolean accountAccessLevel(UUID accountId, UUID testId);
    boolean isTestEmpty(UUID testid);
    TestAttemptResponse startTest(UUID testId, UUID accountId);
    UserAnswerResponse saveAnswer(UUID resultId, SubmitAnswerRequest request, UUID accountId);
    List<UserAnswerResponse> saveMutipleAnswers(UUID resultId, SubmitTestRequest request, UUID accountId);


}
