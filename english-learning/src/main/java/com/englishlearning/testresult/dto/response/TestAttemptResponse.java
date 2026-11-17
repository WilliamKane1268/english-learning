package com.englishlearning.testresult.dto.response;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class TestAttemptResponse {
    // Gói toàn bộ thông tin phiên thi vừa tạo (resultId, title, durationMinutes, startedAt) và chứa danh sách các câu hỏi bên trong.
    @NotNull
    private UUID resultId;
    @NotNull
    private UUID testId;
    private String title;
    @NotNull
    private Integer durationMinutes;
    private LocalDateTime startedAt;
    private List<QuestionForAttemptResponse> userAnswers = new ArrayList<>();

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

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public List<QuestionForAttemptResponse> getUserAnswers() {
        return userAnswers;
    }

    public void setUserAnswers(List<QuestionForAttemptResponse> userAnswers) {
        this.userAnswers = userAnswers;
    }
}
