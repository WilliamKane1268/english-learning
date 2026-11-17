package com.englishlearning.testresult.dto.response;

import com.englishlearning.common.enums.TestResultStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class TestResultDetailResponse {
   // Dùng khi user bấm vào 1 lần thi cũ để xem chi tiết từng câu đúng/sai. Chứa thông tin tổng quan của lần thi đó kèm danh sách các câu hỏi chi tiết.
    private UUID resultId;
    private String title;
    private Double score;
    private Integer correctAnswers;
    private Integer totalQuestions;
    private TestResultStatus status;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    List<QuestionResultDetailResponse> questions;

    public UUID getResultId() {
        return resultId;
    }

    public void setResultId(UUID resultId) {
        this.resultId = resultId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Double getScore() {
        return score;
    }

    public void setScore(Double score) {
        this.score = score;
    }

    public Integer getCorrectAnswers() {
        return correctAnswers;
    }

    public void setCorrectAnswers(Integer correctAnswers) {
        this.correctAnswers = correctAnswers;
    }

    public Integer getTotalQuestions() {
        return totalQuestions;
    }

    public void setTotalQuestions(Integer totalQuestions) {
        this.totalQuestions = totalQuestions;
    }

    public TestResultStatus getStatus() {
        return status;
    }

    public void setStatus(TestResultStatus status) {
        this.status = status;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public List<QuestionResultDetailResponse> getQuestions() {
        return questions;
    }

    public void setQuestions(List<QuestionResultDetailResponse> questions) {
        this.questions = questions;
    }
}
