package com.englishlearning.useranswer.dto.request;

import java.util.List;

public class SubmitAnswerRequest {
    private List<SubmitAnswerRequest> answers;

    public List<SubmitAnswerRequest> getAnswers() {
        return answers;
    }

    public void setAnswers(List<SubmitAnswerRequest> answers) {
        this.answers = answers;
    }
}
