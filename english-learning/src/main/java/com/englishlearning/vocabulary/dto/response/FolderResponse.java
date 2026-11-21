package com.englishlearning.vocabulary.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public class FolderResponse {
    private UUID id;
    private String folderName;
    private LocalDateTime createdAt;
    private Integer totalFlashCards;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getFolderName() {
        return folderName;
    }

    public void setFolderName(String folderName) {
        this.folderName = folderName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Integer getTotalFlashCards() {
        return totalFlashCards;
    }

    public void setTotalFlashCards(Integer totalFlashCards) {
        this.totalFlashCards = totalFlashCards;
    }
}
