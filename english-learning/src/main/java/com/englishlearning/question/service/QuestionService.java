package com.englishlearning.question.service;

import com.englishlearning.question.dto.request.QuestionCreateRequest;
import com.englishlearning.question.dto.request.QuestionUpdateRequest;
import com.englishlearning.question.dto.response.QuestionResponseWithAnswer;
import com.englishlearning.question.dto.response.QuestionResponseWithoutAnswer;

import java.util.List;
import java.util.UUID;

public interface QuestionService {
    QuestionResponseWithAnswer createQuestion(UUID contentId, QuestionCreateRequest request);
    QuestionResponseWithAnswer updateQuestion(UUID questionId, QuestionUpdateRequest request);
    void deleteQuestion(UUID questionId);
    QuestionResponseWithAnswer getQuestionById(UUID questionId);
    List<QuestionResponseWithoutAnswer> getQuestionsByContentId(UUID contentId);
    void reorderQuestions(UUID contentId, List<UUID> questionIds);
}
