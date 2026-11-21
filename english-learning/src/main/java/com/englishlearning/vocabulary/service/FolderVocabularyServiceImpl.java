package com.englishlearning.vocabulary.service;

import com.englishlearning.account.entity.Account;
import com.englishlearning.account.repository.AccountRepository;
import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.vocabulary.dto.request.FolderCreateRequest;
import com.englishlearning.vocabulary.dto.request.FolderUpdateRequest;
import com.englishlearning.vocabulary.dto.response.VocabularyStatisticsResponse;
import com.englishlearning.vocabulary.dto.response.FolderDetailResponse;
import com.englishlearning.vocabulary.dto.response.FolderResponse;
import com.englishlearning.vocabulary.entity.FolderVocabulary;
import com.englishlearning.vocabulary.mapper.FolderVocabularyMapper;
import com.englishlearning.vocabulary.repository.FlashCardRepository;
import com.englishlearning.vocabulary.repository.FolderVocabularyRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class FolderVocabularyServiceImpl implements FolderVocabularyService {

    private final FolderVocabularyMapper folderVocabularyMapper;
    private final AccountRepository accountRepository;
    private final FolderVocabularyRepository folderVocabularyRepository;
    private final FlashCardRepository flashCardRepository;

    public FolderVocabularyServiceImpl(FolderVocabularyMapper folderVocabularyMapper, AccountRepository accountRepository, FolderVocabularyRepository folderVocabularyRepository,FlashCardRepository flashCardRepository) {
        this.folderVocabularyMapper = folderVocabularyMapper;
        this.accountRepository = accountRepository;
        this.folderVocabularyRepository = folderVocabularyRepository;
        this.flashCardRepository = flashCardRepository;
    }

    public FolderResponse createFolder(UUID accountId, FolderCreateRequest request){
        Account account = accountRepository.findById(accountId).orElseThrow(()-> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FolderVocabulary folderVocabulary = folderVocabularyMapper.toFolderVocabulary(request);
        folderVocabulary.setAccount(account);
        folderVocabularyRepository.save(folderVocabulary);
        return folderVocabularyMapper.toFolderResponse(folderVocabulary);
    }

    public FolderResponse updateFolder(UUID accountId, UUID folderId, FolderUpdateRequest request){
        Account account = accountRepository.findById(accountId).orElseThrow(()-> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FolderVocabulary folderVocabulary = folderVocabularyRepository.findByIdAndAccount_Uuid(folderId,accountId).orElseThrow(() -> new ResourceNotFoundException("Folder with this id is not existed: " + folderId));
        folderVocabularyRepository.save(folderVocabularyMapper.updateFolder(folderVocabulary,request));
        return folderVocabularyMapper.toFolderResponse(folderVocabulary);
    }
    public void deleteFolder(UUID accountId, UUID folderId){
        Account account = accountRepository.findById(accountId).orElseThrow(()-> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FolderVocabulary folderVocabulary = folderVocabularyRepository.findByIdAndAccount_Uuid(folderId,accountId).orElseThrow(() -> new ResourceNotFoundException("Folder with this id is not existed: " + folderId));
        folderVocabularyRepository.delete(folderVocabulary);
    }
    public FolderDetailResponse getFolderById(UUID accountId, UUID folderId){
        Account account = accountRepository.findById(accountId).orElseThrow(()-> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        return folderVocabularyMapper.toFolderDetailResponse(folderVocabularyRepository.findByIdAndAccount_Uuid(folderId,accountId).orElseThrow(() -> new ResourceNotFoundException("Folder with this id is not existed: " + folderId)));
    }
    public List<FolderResponse> getAllFoldersByAccount(UUID accountId){
        return folderVocabularyRepository.findAllByAccount_UuidOrderByCreatedAtDesc(accountId).stream().map(folderVocabularyMapper::toFolderResponse).toList();
    }
    public VocabularyStatisticsResponse getFolderStatistics(UUID accountId){
        Account account = accountRepository.findById(accountId).orElseThrow(()-> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        VocabularyStatisticsResponse response = new VocabularyStatisticsResponse();
        Integer totalFolders = getAllFoldersByAccount(accountId).size();
        Integer totalFlashCards = getAllFoldersByAccount(accountId).stream().mapToInt(FolderResponse::getTotalFlashCards).sum();
        Integer dueFlashCards = flashCardRepository.findDueFlashCardsByAccountId(accountId, LocalDateTime.now()).size();
        Integer reviewdFlashCards = flashCardRepository.findReviewedFlashCardsByAccountId(accountId).size();
        response.setTotalFlashCards(totalFlashCards);
        response.setTotalFolders(totalFolders);
        response.setDueFlashCards(dueFlashCards);
        response.setReviewdFlashCards(reviewdFlashCards);
        return response;
    }
}
