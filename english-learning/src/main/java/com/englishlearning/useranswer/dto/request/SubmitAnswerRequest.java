package com.englishlearning.useranswer.dto.request;

import java.util.List;
import java.util.UUID;

public class SubmitAnswerRequest {
    // Đại diện cho 1 câu trả lời lẻ (questionId, userAnswer).
    private UUID questionId;
    private String userAnswer;

    public UUID getQuestionId() {
        return questionId;
    }

    public void setQuestionId(UUID questionId) {
        this.questionId = questionId;
    }

    public String getUserAnswer() {
        return userAnswer;
    }

    public void setUserAnswer(String userAnswer) {
        this.userAnswer = userAnswer;
    }
}
