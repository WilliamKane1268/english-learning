package com.englishlearning.testresult.grading;

import lombok.Builder;
import lombok.Data;
import org.springframework.context.annotation.Bean;

import java.util.Map;
import java.util.UUID;

@Builder
@Data
public class GradingResult {
    private int totalQuestions;
    private int correctAnswers;
    private double score;
    private Map<UUID, Boolean> questionResults;

    public int getTotalQuestions() {
        return totalQuestions;
    }

    public void setTotalQuestions(int totalQuestions) {
        this.totalQuestions = totalQuestions;
    }

    public int getCorrectAnswers() {
        return correctAnswers;
    }

    public void setCorrectAnswers(int correctAnswers) {
        this.correctAnswers = correctAnswers;
    }

    public double getScore() {
        return score;
    }

    public void setScore(double score) {
        this.score = score;
    }

    public Map<UUID, Boolean> getQuestionResults() {
        return questionResults;
    }

    public void setQuestionResults(Map<UUID, Boolean> questionResults) {
        this.questionResults = questionResults;
    }
}
