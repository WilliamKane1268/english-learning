package com.englishlearning.vocabulary.service;

import com.englishlearning.vocabulary.dto.request.FlashCardCreateRequest;
import com.englishlearning.vocabulary.dto.request.FlashCardReviewRequest;
import com.englishlearning.vocabulary.dto.request.FlashCardUpdateRequest;
import com.englishlearning.vocabulary.dto.response.FlashCardResponse;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public interface FlashCardService {
    FlashCardResponse createFlashCard(UUID accountId, UUID folderId, FlashCardCreateRequest request);

    FlashCardResponse updateFlashCard(UUID accountId, UUID folderId, UUID flashcardId, FlashCardUpdateRequest request);

    void deleteFlashCard(UUID accountId, UUID flashcardId);

    FlashCardResponse getFlashCardById(UUID accountId, UUID flashcardId);

    List<FlashCardResponse> searchFlashCard(UUID accountId, UUID folderId, String keyword);

    List<FlashCardResponse> getFlashCardByFolder(UUID accountId, UUID folderId);

    FlashCardResponse moveFlashCard(UUID accountId, UUID flashcardId, UUID targetFolderId);

    List<FlashCardResponse> getDueFlashCardsByFolder(UUID accountId, UUID folderId);

    List<FlashCardResponse> getDueFlashCards(UUID accountId);

    FlashCardResponse reviewFlashCard(UUID accountId, UUID flashcardId, FlashCardReviewRequest request);
}
