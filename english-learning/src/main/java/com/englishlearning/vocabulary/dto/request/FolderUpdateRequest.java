package com.englishlearning.vocabulary.dto.request;

import jakarta.validation.constraints.NotBlank;

public class FolderUpdateRequest {
    @NotBlank(message = "...")
    private String folderName;

    public String getFolderName() {
        return folderName;
    }

    public void setFolderName(String folderName) {
        this.folderName = folderName;
    }
}
