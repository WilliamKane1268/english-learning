package com.englishlearning.vocabulary.dto.response;

public class VocabularyStatisticsResponse {
    /*
    totalFolders, totalFlashCards, dueFlashCards, reviewedFlashCards
     */

    private Integer totalFolders;
    private Integer totalFlashCards;
    private Integer dueFlashCards;
    private Integer reviewdFlashCards;

    public Integer getTotalFolders() {
        return totalFolders;
    }

    public void setTotalFolders(Integer totalFolders) {
        this.totalFolders = totalFolders;
    }

    public Integer getReviewdFlashCards() {
        return reviewdFlashCards;
    }

    public void setReviewdFlashCards(Integer reviewdFlashCards) {
        this.reviewdFlashCards = reviewdFlashCards;
    }

    public Integer getDueFlashCards() {
        return dueFlashCards;
    }

    public void setDueFlashCards(Integer dueFlashCards) {
        this.dueFlashCards = dueFlashCards;
    }

    public Integer getTotalFlashCards() {
        return totalFlashCards;
    }

    public void setTotalFlashCards(Integer totalFlashCards) {
        this.totalFlashCards = totalFlashCards;
    }
}
