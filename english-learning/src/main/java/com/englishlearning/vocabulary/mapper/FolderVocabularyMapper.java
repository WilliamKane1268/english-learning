package com.englishlearning.vocabulary.mapper;

import com.englishlearning.vocabulary.dto.request.FolderCreateRequest;
import com.englishlearning.vocabulary.dto.request.FolderUpdateRequest;
import com.englishlearning.vocabulary.dto.response.FolderDetailResponse;
import com.englishlearning.vocabulary.dto.response.FolderResponse;
import com.englishlearning.vocabulary.entity.FolderVocabulary;
import org.springframework.stereotype.Component;

@Component
public class FolderVocabularyMapper {

    public FolderResponse toFolderResponse(FolderVocabulary folderVocabulary){
        FolderResponse response = new FolderResponse();
        response.setId(folderVocabulary.getId());
        response.setTotalFlashCards(folderVocabulary.getFlashCards().size());
        response.setCreatedAt(folderVocabulary.getCreatedAt());
        response.setFolderName(folderVocabulary.getFolderName());
        return response;
    }
    public FolderDetailResponse toFolderDetailResponse(FolderVocabulary folderVocabulary){
        FolderDetailResponse response = new FolderDetailResponse();
        response.setId(folderVocabulary.getId());
        response.setFolderName(folderVocabulary.getFolderName());
        response.setCreatedDate(folderVocabulary.getCreatedAt());
        response.setFlashCards(folderVocabulary.getFlashCards());
        return response;
    }
    public FolderVocabulary toFolderVocabulary(FolderCreateRequest request){
        FolderVocabulary folderVocabulary = new FolderVocabulary();
        folderVocabulary.setFolderName(request.getFolderName());
        return folderVocabulary;
    }
    public FolderVocabulary updateFolder(FolderVocabulary folderVocabulary, FolderUpdateRequest request){
        folderVocabulary.setFolderName(request.getFolderName());
        return folderVocabulary;
    }
}
