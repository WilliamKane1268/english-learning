package com.englishlearning.testresult.dto.request;

import jakarta.validation.constraints.NotNull;

public class SubmitTestRequest {

    @NotNull
    private String questionId;
    private String userAnswer;

    public String getQuestionId() {
        return questionId;
    }

    public void setQuestionId(String questionId) {
        this.questionId = questionId;
    }

    public String getUserAnswer() {
        return userAnswer;
    }

    public void setUserAnswer(String userAnswer) {
        this.userAnswer = userAnswer;
    }
}
