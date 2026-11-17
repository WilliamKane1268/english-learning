package com.englishlearning.vocabulary.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public class FlashCardResponse {
    private UUID id;
    private String word;
    private String meaning;
    private String example;
    private String audioUrl;
    private String imageUrl;
    private Integer reviewCount;
    private Integer intervalDays;
    private LocalDateTime nextReviewAt;
    private LocalDateTime lastReviewAt;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getWord() {
        return word;
    }

    public void setWord(String word) {
        this.word = word;
    }

    public String getMeaning() {
        return meaning;
    }

    public void setMeaning(String meaning) {
        this.meaning = meaning;
    }

    public String getExample() {
        return example;
    }

    public void setExample(String example) {
        this.example = example;
    }

    public String getAudioUrl() {
        return audioUrl;
    }

    public void setAudioUrl(String audioUrl) {
        this.audioUrl = audioUrl;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Integer getReviewCount() {
        return reviewCount;
    }

    public void setReviewCount(Integer reviewCount) {
        this.reviewCount = reviewCount;
    }

    public Integer getIntervalDays() {
        return intervalDays;
    }

    public void setIntervalDays(Integer intervalDays) {
        this.intervalDays = intervalDays;
    }

    public LocalDateTime getNextReviewAt() {
        return nextReviewAt;
    }

    public void setNextReviewAt(LocalDateTime nextReviewAt) {
        this.nextReviewAt = nextReviewAt;
    }

    public LocalDateTime getLastReviewAt() {
        return lastReviewAt;
    }

    public void setLastReviewAt(LocalDateTime lastReviewAt) {
        this.lastReviewAt = lastReviewAt;
    }

    /*
     reviewCount, intervalDays, nextReviewAt, lastReviewAt.
     */
}
