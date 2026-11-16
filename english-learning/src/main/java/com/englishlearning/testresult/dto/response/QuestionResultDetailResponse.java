package com.englishlearning.testresult.dto.response;

import com.englishlearning.questionoption.dto.response.QuestionOptionResponse;

import java.util.List;
import java.util.UUID;

public class QuestionResultDetailResponse {
    // Lúc này bài đã thi xong nên nó mở khóa đầy đủ dữ liệu: cả userAnswer, correctAnswer, và isCorrect để Frontend tô màu xanh/đỏ từng câu.
    private UUID questionId;
    private String questionType;
    private List<QuestionOptionResponse> options;
    private String userAnswer;
    private String correctAnswer;
    private Boolean isCorrect;
    private Integer orderIndex;

    public UUID getQuestionId() {
        return questionId;
    }

    public void setQuestionId(UUID questionId) {
        this.questionId = questionId;
    }

    public String getQuestionType() {
        return questionType;
    }

    public void setQuestionType(String questionType) {
        this.questionType = questionType;
    }

    public List<QuestionOptionResponse> getOptions() {
        return options;
    }

    public void setOptions(List<QuestionOptionResponse> options) {
        this.options = options;
    }

    public String getUserAnswer() {
        return userAnswer;
    }

    public void setUserAnswer(String userAnswer) {
        this.userAnswer = userAnswer;
    }

    public String getCorrectAnswer() {
        return correctAnswer;
    }

    public void setCorrectAnswer(String correctAnswer) {
        this.correctAnswer = correctAnswer;
    }

    public Boolean getCorrect() {
        return isCorrect;
    }

    public void setCorrect(Boolean correct) {
        isCorrect = correct;
    }

    public Integer getOrderIndex() {
        return orderIndex;
    }

    public void setOrderIndex(Integer orderIndex) {
        this.orderIndex = orderIndex;
    }
}
