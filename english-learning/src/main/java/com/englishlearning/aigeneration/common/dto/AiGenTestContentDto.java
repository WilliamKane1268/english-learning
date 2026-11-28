package com.englishlearning.aigeneration.common.dto;

import com.englishlearning.testcontent.dto.request.TestContentCreateRequest;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;
@JsonIgnoreProperties(ignoreUnknown = true)
public class AiGenTestContentDto {
    private TestContentCreateRequest content;
    private List<AiGenQuestionDto> questions;

    public TestContentCreateRequest getContent() {
        return content;
    }

    public void setContent(TestContentCreateRequest content) {
        this.content = content;
    }

    public List<AiGenQuestionDto> getQuestions() {
        return questions;
    }

    public void setQuestions(List<AiGenQuestionDto> questions) {
        this.questions = questions;
    }
}
