package com.englishlearning.vocabulary.service;

import com.englishlearning.vocabulary.dto.request.FolderCreateRequest;
import com.englishlearning.vocabulary.dto.request.FolderUpdateRequest;
import com.englishlearning.vocabulary.dto.response.VocabularyStatisticsResponse;
import com.englishlearning.vocabulary.dto.response.FolderDetailResponse;
import com.englishlearning.vocabulary.dto.response.FolderResponse;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public interface FolderVocabularyService {
    FolderResponse createFolder(UUID accountId, FolderCreateRequest request);
    FolderResponse updateFolder(UUID accountId, UUID folderId, FolderUpdateRequest request);
    void deleteFolder(UUID accountId, UUID folderId);
    FolderDetailResponse getFolderById(UUID accountId, UUID folderId);
    List<FolderResponse> getAllFoldersByAccount(UUID accountId);
    VocabularyStatisticsResponse getFolderStatistics(UUID accountId);
}
