package com.englishlearning.useranswer.mapper;

import com.englishlearning.question.entity.Question;
import com.englishlearning.questionoption.mapper.QuestionOptionMapper;
import com.englishlearning.testresult.dto.response.QuestionResultDetailResponse;
import com.englishlearning.testresult.entity.TestResult;
import com.englishlearning.useranswer.dto.request.SubmitAnswerRequest;
import com.englishlearning.useranswer.dto.response.UserAnswerResponse;
import com.englishlearning.useranswer.entity.UserAnswer;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
public class UserAnswerMapper {
    private final QuestionOptionMapper questionOptionMapper;

    public UserAnswerMapper(QuestionOptionMapper questionOptionMapper) {
        this.questionOptionMapper = questionOptionMapper;
    }

    public UserAnswerResponse toUserAnswerResponse(UserAnswer userAnswer) {
        if (userAnswer == null) return null;

        UserAnswerResponse response = new UserAnswerResponse();
        response.setQuestionId(
                userAnswer.getQuestion() != null ? userAnswer.getQuestion().getUuid() : null
        );
        response.setUserAnswer(userAnswer.getUserAnswer());
        response.setCorrect(userAnswer.getCorrect());
        return response;
    }

    public UserAnswer toUserAnswer(SubmitAnswerRequest request,Question question, TestResult testResult, boolean isCorrect){
        if (request == null || testResult == null || question == null) return null;
        UserAnswer userAnswer = new UserAnswer();
        userAnswer.setCorrect(isCorrect);
        userAnswer.setId(request.getQuestionId());
        userAnswer.setQuestion(question);
        userAnswer.setTestResult(testResult);
        userAnswer.setUserAnswer(request.getUserAnswer());
        return userAnswer;
    }

    public List<UserAnswerResponse> toUserAnswerResponseList(List<UserAnswer> userAnswers) {
        if (userAnswers == null || userAnswers.isEmpty()) return Collections.emptyList();

        return userAnswers.stream()
                .map(this::toUserAnswerResponse)
                .toList();
    }

    public QuestionResultDetailResponse toQuestionResultDetailResponse(Question question, UserAnswer userAnswer) {
        if (question == null) return null;

        QuestionResultDetailResponse response = new QuestionResultDetailResponse();
        response.setQuestionId(question.getUuid());
        response.setQuestionContent(question.getQuestionContent());
        response.setQuestionType(
                question.getTestContent() != null ? question.getTestContent().getQuestionType() : null
        );
        response.setOptions(
                question.getOptions() != null
                        ? question.getOptions().stream().map(questionOptionMapper::toResponse).toList()
                        : Collections.emptyList()
        );
        response.setOrderIndex(question.getOrderIndex());
        response.setCorrectAnswer(question.getCorrectAnswer());

        // Trường hợp user bỏ trống câu hỏi thì userAnswer có thể bị null
        if (userAnswer != null) {
            response.setUserAnswer(userAnswer.getUserAnswer());
            response.setCorrect(Boolean.TRUE.equals(userAnswer.getCorrect()));
        } else {
            response.setUserAnswer(null);
            response.setCorrect(false);
        }

        return response;
    }
}