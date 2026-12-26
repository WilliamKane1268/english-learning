package com.englishlearning.testresult.mapper;

import com.englishlearning.common.enums.QuestionType;
import com.englishlearning.question.entity.Question;
import com.englishlearning.questionoption.mapper.QuestionOptionMapper;
import com.englishlearning.test.entity.Test;
import com.englishlearning.testresult.dto.response.*;
import com.englishlearning.testresult.entity.TestResult;
import com.englishlearning.useranswer.entity.UserAnswer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class TestResultMapper {
    private final QuestionOptionMapper questionOptionMapper;

    public TestResultMapper(QuestionOptionMapper questionOptionMapper){
        this.questionOptionMapper = questionOptionMapper;
    }

    public QuestionResultDetailResponse toQuestionResultDetailResponse(Question question, UserAnswer userAnswer){
        if (question == null) return null;
        QuestionResultDetailResponse response = new QuestionResultDetailResponse();
        response.setQuestionContent(question.getQuestionContent());
        response.setOptions(question.getOptions().stream().map(questionOptionMapper::toResponse).toList());
        response.setOrderIndex(question.getOrderIndex());
        response.setQuestionId(question.getUuid());
        response.setQuestionType(question.getTestContent().getQuestionType());

        String submittedAnswer = (userAnswer != null) ? userAnswer.getUserAnswer() : null;
        response.setUserAnswer(submittedAnswer);
        response.setCorrectAnswer(question.getCorrectAnswer());

        if (submittedAnswer != null && !submittedAnswer.isBlank() && question.getCorrectAnswer() != null) {
            response.setCorrect(question.getCorrectAnswer().equalsIgnoreCase(submittedAnswer.trim()));
        } else {
            response.setCorrect(false);
        }

        return response;
    }

    public QuestionForAttemptResponse toQuestionForAttemptResponse(Question question){
        if(question == null) return null;
        QuestionForAttemptResponse response = new QuestionForAttemptResponse();
        response.setQuestionContent(question.getQuestionContent());
        response.setOptions(question.getOptions().stream().map(questionOptionMapper::toResponse).toList());
        response.setOrderIndex(question.getOrderIndex());
        response.setQuestionId(question.getUuid());
        response.setQuestionType(question.getTestContent().getQuestionType());
        return response;
    };

    public TestAttemptResponse toTestAttemptResponse(TestResult result, Test test, List<Question> questions, List<UserAnswer> useranwers){
        if (result == null || test == null || questions == null) return null;
        TestAttemptResponse response = new TestAttemptResponse();
        response.setTestId(test.getUuid());
        response.setDurationMinutes(test.getDurationMinutes());
        response.setResultId(result.getId());
        response.setStartedAt(result.getStartedAt());
        response.setTitle(test.getTitle());
        response.setUserAnswers(questions.stream().map(this::toQuestionForAttemptResponse).toList());
        return response;
    };
    public TestResultResponse toTestResultResponse(TestResult testResult) {
        if (testResult == null) return null;
        TestResultResponse response = new TestResultResponse();
        response.setCompletedAt(testResult.getCompletedAt());
        response.setCorrectAnswers(testResult.getCorrectAnswers());
        response.setResultId(testResult.getId());
        response.setScore(testResult.getScore());
        response.setStartedAt(testResult.getStartedAt());
        response.setStatus(testResult.getStatus());
        response.setTestId(testResult.getTest().getUuid());
        response.setTitle(testResult.getTest().getTitle());
        response.setTotalQuestions(testResult.getTotalQuestions());
        if (testResult.getAccount() != null) {
            response.setAccountId(testResult.getAccount().getUuid());
            response.setAccountName(testResult.getAccount().getName());
            response.setAccountEmail(testResult.getAccount().getEmail());
        }
        return response;
    };
    public TestResultDetailResponse toTestResultDetailResponse(
            TestResult testResult,
            List<QuestionResultDetailResponse> questionDetails
    ) {
        if (testResult == null || questionDetails == null) return null;
        TestResultDetailResponse response = new TestResultDetailResponse();
        response.setCompletedAt(testResult.getCompletedAt());
        response.setCorrectAnswers(testResult.getCorrectAnswers());
        response.setResultId(testResult.getId());
        response.setScore(testResult.getScore());
        response.setStartedAt(testResult.getStartedAt());
        response.setStatus(testResult.getStatus());
        response.setTitle(testResult.getTest().getTitle());
        response.setTotalQuestions(testResult.getTotalQuestions());
        response.setQuestions(questionDetails);
        return response;
    };
    public TestHistoryResponse toTestHistoryResponse(TestResult testResult) {
        if (testResult == null) return null;
        TestHistoryResponse response = new TestHistoryResponse();
        response.setCompletedAt(testResult.getCompletedAt());
        response.setCorrectAnswers(testResult.getCorrectAnswers());
        response.setResultId(testResult.getId());
        response.setScore(testResult.getScore());
        response.setStartedAt(testResult.getStartedAt());
        response.setStatus(testResult.getStatus());
        response.setTitle(testResult.getTest().getTitle());
        response.setTotalQuestions(testResult.getTotalQuestions());
        return response;
    };

    public List<TestHistoryResponse> toTestHistoryResponseList(List<TestResult> testResults) {
        if (testResults == null) return null;
        return testResults.stream().map(this::toTestHistoryResponse).toList();
    };
}
