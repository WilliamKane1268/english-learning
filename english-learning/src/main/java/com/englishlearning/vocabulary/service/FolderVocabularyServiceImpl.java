package com.englishlearning.vocabulary.service;

import com.englishlearning.account.entity.Account;
import com.englishlearning.account.repository.AccountRepository;
import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.vocabulary.dto.request.FolderCreateRequest;
import com.englishlearning.vocabulary.dto.request.FolderUpdateRequest;
import com.englishlearning.vocabulary.dto.request.VocabularyStatisticsResponse;
import com.englishlearning.vocabulary.dto.response.FolderDetailResponse;
import com.englishlearning.vocabulary.dto.response.FolderResponse;
import com.englishlearning.vocabulary.entity.FolderVocabulary;
import com.englishlearning.vocabulary.mapper.FolderVocabularyMapper;
import com.englishlearning.vocabulary.repository.FolderVocabularyRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class FolderVocabularyServiceImpl {

    private final FolderVocabularyMapper folderVocabularyMapper;
    private final AccountRepository accountRepository;
    private final FolderVocabularyRepository folderVocabularyRepository;

    public FolderVocabularyServiceImpl(FolderVocabularyMapper folderVocabularyMapper, AccountRepository accountRepository, FolderVocabularyRepository folderVocabularyRepository) {
        this.folderVocabularyMapper = folderVocabularyMapper;
        this.accountRepository = accountRepository;
        this.folderVocabularyRepository = folderVocabularyRepository;
    }

    public FolderResponse createFolder(UUID accountId, FolderCreateRequest request){
        Account account = accountRepository.findById(accountId).orElseThrow(()-> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FolderVocabulary folderVocabulary = folderVocabularyMapper.toFolderVocabulary(request);
        folderVocabulary.setAccount(account);
        return folderVocabularyMapper.toFolderResponse(folderVocabulary);
    }

    public FolderResponse updateFolder(UUID accountId, UUID folderId, FolderUpdateRequest request){
        Account account = accountRepository.findById(accountId).orElseThrow(()-> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        Optional<FolderVocabulary> folderVocabulary = folderVocabularyRepository.findByIdAndAccount_Uuid(accountId,folderId);
        folderVocabularyMapper.updateFolder(folderVocabulary.get(),request);
        return folderVocabularyMapper.toFolderResponse(folderVocabulary.get());
    }
    // void deleteFolder(UUID accountId, UUID folderId);
    // FolderDetailResponse getFolderById(UUID accountId, UUID folderId);
    // List<FolderResponse> getAllFoldersByAccount(UUID accountId);
    // VocabularyStatisticsResponse getFolderStatistics(UUID accountId);
}
