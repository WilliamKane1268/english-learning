package com.englishlearning.testresult.mapper;

import com.englishlearning.question.entity.Question;
import com.englishlearning.test.entity.Test;
import com.englishlearning.testresult.dto.response.*;
import com.englishlearning.testresult.entity.TestResult;

import java.util.List;

public class TestResultMapper {
    public QuestionForAttemptResponse toQuestionForAttemptResponse(Question question){};
    public TestAttemptResponse toTestAttemptResponse(TestResult result, Test test, List<Question> questions){};
    public TestResultResponse toTestResultResponse(TestResult entity) {};
    public TestResultDetailResponse toTestResultDetailResponse(
            TestResult entity,
            List<QuestionResultDetailResponse> questionDetails
    ) {};
    public TestHistoryResponse toTestHistoryResponse(TestResult entity) {};
    public List<TestHistoryResponse> toTestHistoryResponseList(List<TestResult> entities) {};





}
