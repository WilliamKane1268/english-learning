package com.englishlearning.vocabulary.service;

import com.englishlearning.account.entity.Account;
import com.englishlearning.account.repository.AccountRepository;
import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.vocabulary.dto.request.FlashCardCreateRequest;
import com.englishlearning.vocabulary.dto.request.FlashCardReviewRequest;
import com.englishlearning.vocabulary.dto.request.FlashCardUpdateRequest;
import com.englishlearning.vocabulary.dto.response.FlashCardResponse;
import com.englishlearning.vocabulary.entity.FlashCard;
import com.englishlearning.vocabulary.entity.FolderVocabulary;
import com.englishlearning.vocabulary.mapper.FlashCardMapper;
import com.englishlearning.vocabulary.repository.FlashCardRepository;
import com.englishlearning.vocabulary.repository.FolderVocabularyRepository;
import com.englishlearning.vocabulary.review.ReviewScheduleCalculator;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class FlashCardServiceImpl implements FlashCardService{

    private final FlashCardMapper flashCardMapper;
    private final FolderVocabularyRepository folderVocabularyRepository;
    private final AccountRepository accountRepository;
    private final FlashCardRepository flashCardRepository;
    private final ReviewScheduleCalculator reviewScheduleCalculator;

    public FlashCardServiceImpl(FlashCardMapper flashCardMapper, FolderVocabularyRepository folderVocabularyRepository, AccountRepository accountRepository, FlashCardRepository flashCardRepository, ReviewScheduleCalculator reviewScheduleCalculator){
        this.flashCardMapper = flashCardMapper;
        this.folderVocabularyRepository = folderVocabularyRepository;
        this.accountRepository = accountRepository;
        this.flashCardRepository = flashCardRepository;
        this.reviewScheduleCalculator = reviewScheduleCalculator;
    }


    @Override
    public FlashCardResponse createFlashCard(UUID accountId, UUID folderId, FlashCardCreateRequest request){
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FolderVocabulary folderVocabulary = folderVocabularyRepository.findById(folderId).orElseThrow(() -> new ResourceNotFoundException("Folder Vocabulary with this id is not existed: " + folderId));
        FlashCard flashCard = flashCardMapper.toFlashcard(request);
        flashCard.setFolderVocabulary(folderVocabulary);
        flashCardRepository.save(flashCard);
        return flashCardMapper.toFlashCardResponse(flashCard);
    }

    @Override
    public FlashCardResponse updateFlashCard(UUID accountId, UUID folderId, UUID flashcardId, FlashCardUpdateRequest request){
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FolderVocabulary folderVocabulary = folderVocabularyRepository.findById(folderId).orElseThrow(() -> new ResourceNotFoundException("Folder Vocabulary with this id is not existed: " + folderId));
        FlashCard flashCard = flashCardRepository.findById(flashcardId).orElseThrow(() -> new ResourceNotFoundException("Flash card with this id is not existed: " + flashcardId));
        flashCard = flashCardMapper.updateFlashCard(flashCard, request);
        flashCardRepository.save(flashCard);
        return flashCardMapper.toFlashCardResponse(flashCard);
    }

    @Override
    public void deleteFlashCard(UUID accountId, UUID flashcardId){
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FlashCard flashCard = flashCardRepository.findById(flashcardId).orElseThrow(() -> new ResourceNotFoundException("Flash card with this id is not existed: " + flashcardId));
        flashCardRepository.delete(flashCard);
    }

    @Override
    public FlashCardResponse getFlashCardById(UUID accountId, UUID flashcardId){
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FlashCard flashCard = flashCardRepository.findById(flashcardId).orElseThrow(() -> new ResourceNotFoundException("Flash card with this id is not existed: " + flashcardId));
        return  flashCardMapper.toFlashCardResponse(flashCard);
    }

    @Override
    public List<FlashCardResponse> getFlashCardByFolder(UUID accountId, UUID folderId){
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FolderVocabulary folderVocabulary = folderVocabularyRepository.findById(folderId).orElseThrow(() -> new ResourceNotFoundException("Folder Vocabulary with this id is not existed: " + folderId));
        return flashCardRepository.findAllByFolderVocabularyId(folderId).stream().map(flashCardMapper::toFlashCardResponse).toList();
    }

    @Override
    public List<FlashCardResponse> searchFlashCard(UUID accountId, UUID folderId, String keyword){
        FolderVocabulary folderVocabulary = folderVocabularyRepository.findById(folderId).orElseThrow(() -> new ResourceNotFoundException("Folder Vocabulary with this id is not existed: " + folderId));
        if (keyword == null || keyword.trim().isEmpty()) return  getFlashCardByFolder(accountId , folderId);
        return flashCardRepository.searchByFolderIdAndKeyword(folderId, keyword).stream().map(flashCardMapper::toFlashCardResponse).toList();
    }

    @Override
    public FlashCardResponse moveFlashCard(UUID accountId, UUID flashcardId, UUID targetFolderId){
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FolderVocabulary folderVocabulary = folderVocabularyRepository.findById(targetFolderId).orElseThrow(() -> new ResourceNotFoundException("Folder Vocabulary with this id is not existed: " + targetFolderId));
        FlashCard flashCard = flashCardRepository.findById(flashcardId).orElseThrow(() -> new ResourceNotFoundException("Flash card with this id is not existed: " + flashcardId));
        flashCard.setFolderVocabulary(folderVocabulary);
        flashCardRepository.save(flashCard);
        return flashCardMapper.toFlashCardResponse(flashCard);
    }

    @Override
    public List<FlashCardResponse> getDueFlashCardsByFolder(UUID accountId, UUID folderId){
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FolderVocabulary folderVocabulary = folderVocabularyRepository.findById(folderId).orElseThrow(() -> new ResourceNotFoundException("Folder Vocabulary with this id is not existed: " + folderId));
        return flashCardRepository.findDueFlashCardsByFolderId(folderId, LocalDateTime.now()).stream().map(flashCardMapper::toFlashCardResponse).toList();
    }

    @Override
    public List<FlashCardResponse> getDueFlashCards(UUID accountId){
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        return flashCardRepository.findDueFlashCardsByAccountId(accountId, LocalDateTime.now()).stream().map(flashCardMapper::toFlashCardResponse).toList();
    }

    @Override
    public FlashCardResponse reviewFlashCard(UUID accountId, UUID flashcardId, FlashCardReviewRequest request){
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        FlashCard flashCard = flashCardRepository.findById(flashcardId).orElseThrow(() -> new ResourceNotFoundException("Flash card with this id is not existed: " + flashcardId));
        return flashCardMapper.toFlashCardResponse(flashCardRepository.save(reviewScheduleCalculator.updateSchedule(flashCard,request.getQuality())));
    }
}
