package com.englishlearning.testresult.dto.response;

import com.englishlearning.common.enums.TestResultStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public class TestHistoryResponse {
    // Dùng cho trang danh sách lịch sử thi. Chỉ chứa thông tin rút gọn (testTitle, score, completedAt...) và lược bỏ toàn bộ danh sách câu hỏi để API tải danh sách nhanh, nhẹ.
    private UUID resultId;
    private UUID testId;
    private String title;
    private Double score;
    private Integer correctAnswers;
    private Integer totalQuestions;
    private TestResultStatus status;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;

    public UUID getResultId() {
        return resultId;
    }

    public void setResultId(UUID resultId) {
        this.resultId = resultId;
    }

    public UUID getTestId() {
        return testId;
    }

    public void setTestId(UUID testId) {
        this.testId = testId;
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
}
