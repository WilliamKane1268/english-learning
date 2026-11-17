package com.englishlearning.testresult.dto.response;

import com.englishlearning.common.enums.QuestionType;
import com.englishlearning.questionoption.dto.response.QuestionOptionResponse;

import java.util.List;
import java.util.UUID;

public class QuestionForAttemptResponse {
    // Đại diện cho từng câu hỏi hiển thị trên màn hình làm bài. Đặc điểm quan trọng: Chỉ có questionId, nội dung, options...
    private UUID questionId;
    private String questionContent;
    private QuestionType questionType;
    private List<QuestionOptionResponse> options;
    private Integer orderIndex;

    public Integer getOrderIndex() {
        return orderIndex;
    }

    public void setOrderIndex(Integer orderIndex) {
        this.orderIndex = orderIndex;
    }

    public UUID getQuestionId() {
        return questionId;
    }

    public void setQuestionId(UUID questionId) {
        this.questionId = questionId;
    }

    public String getQuestionContent() {
        return questionContent;
    }

    public void setQuestionContent(String questionContent) {
        this.questionContent = questionContent;
    }

    public QuestionType getQuestionType() {
        return questionType;
    }

    public void setQuestionType(QuestionType questionType) {
        this.questionType = questionType;
    }

    public List<QuestionOptionResponse> getOptions() {
        return options;
    }

    public void setOptions(List<QuestionOptionResponse> options) {
        this.options = options;
    }
}
