package com.englishlearning.vocabulary.dto.response;

import com.englishlearning.vocabulary.entity.FlashCard;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class FolderDetailResponse {
    private UUID id;
    private String folderName;
    private LocalDateTime createdDate;
    private List<FlashCard> flashCards;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public LocalDateTime getCreatedDate() {
        return createdDate;
    }

    public void setCreatedDate(LocalDateTime createdDate) {
        this.createdDate = createdDate;
    }

    public String getFolderName() {
        return folderName;
    }

    public void setFolderName(String folderName) {
        this.folderName = folderName;
    }

    public List<FlashCard> getFlashCards() {
        return flashCards;
    }

    public void setFlashCards(List<FlashCard> flashCards) {
        this.flashCards = flashCards;
    }
}
