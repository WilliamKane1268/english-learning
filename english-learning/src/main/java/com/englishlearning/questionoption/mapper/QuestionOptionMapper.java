package com.englishlearning.questionoption.mapper;

import com.englishlearning.questionoption.dto.request.QuestionOptionCreateRequest;
import com.englishlearning.questionoption.dto.request.QuestionOptionUpdateRequest;
import com.englishlearning.questionoption.dto.response.QuestionOptionResponse;
import com.englishlearning.questionoption.entity.QuestionOption;
import org.springframework.stereotype.Component;

@Component
public class QuestionOptionMapper {

    public QuestionOption toEntity(QuestionOptionCreateRequest request) {
        QuestionOption questionOption = new QuestionOption();

        questionOption.setOptionContent(request.getOptionContent());
        questionOption.setOrderIndex(request.getOrderIndex());

        return questionOption;
    }

    public QuestionOptionResponse toResponse(QuestionOption questionOption) {
        QuestionOptionResponse response = new QuestionOptionResponse();

        response.setId(questionOption.getUuid());
        response.setOptionContent(questionOption.getOptionContent());
        response.setOrderIndex(questionOption.getOrderIndex());

        return response;
    }

    public QuestionOption updateEntity(QuestionOption questionOption, QuestionOptionUpdateRequest request) {
        questionOption.setOptionContent(request.getOptionContent());
        questionOption.setOrderIndex(request.getOrderIndex());
        return  questionOption;
    }
}