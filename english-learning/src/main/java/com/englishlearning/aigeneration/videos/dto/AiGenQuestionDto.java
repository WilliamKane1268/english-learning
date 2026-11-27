package com.englishlearning.aigeneration.videos.dto;

import com.englishlearning.question.dto.request.QuestionCreateRequest;
import com.englishlearning.questionoption.dto.request.QuestionOptionCreateRequest;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;
@JsonIgnoreProperties(ignoreUnknown = true)
public class AiGenQuestionDto {
    private QuestionCreateRequest question;
    private List<QuestionOptionCreateRequest> options;

    public QuestionCreateRequest getQuestion() {
        return question;
    }

    public void setQuestion(QuestionCreateRequest question) {
        this.question = question;
    }

    public List<QuestionOptionCreateRequest> getOptions() {
        return options;
    }

    public void setOptions(List<QuestionOptionCreateRequest> options) {
        this.options = options;
    }
}
