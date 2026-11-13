package com.englishlearning.questionoption.service;

import com.englishlearning.questionoption.dto.request.QuestionOptionCreateRequest;
import com.englishlearning.questionoption.dto.request.QuestionOptionUpdateRequest;
import com.englishlearning.questionoption.dto.response.QuestionOptionResponse;

import java.util.List;
import java.util.UUID;

public interface QuestionOptionService {
    QuestionOptionResponse addOption(UUID questionId, QuestionOptionCreateRequest request);
    QuestionOptionResponse updateOption(UUID optionId, QuestionOptionUpdateRequest request);
    void deleteOption(UUID optionId);
    List<QuestionOptionResponse> getOptionByQuestionId(UUID questionId);
    void reorderOptions (UUID questionId, List<UUID> optionIds);
}
