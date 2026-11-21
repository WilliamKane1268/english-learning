package com.englishlearning.vocabulary.controller;

import com.englishlearning.vocabulary.dto.request.FlashCardReviewRequest;
import com.englishlearning.vocabulary.dto.response.FlashCardResponse;
import com.englishlearning.vocabulary.dto.response.FlashCardReviewResponse;
import com.englishlearning.vocabulary.dto.response.VocabularyStatisticsResponse;
import com.englishlearning.vocabulary.service.FlashCardService;
import com.englishlearning.vocabulary.service.FolderVocabularyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/flashcards")
public class FlashCardReviewController {

    private final FlashCardService flashCardService;
    private final FolderVocabularyService folderVocabularyService;

    public FlashCardReviewController(FolderVocabularyService folderVocabularyService, FlashCardService flashCardService) {
        this.flashCardService = flashCardService;
        this.folderVocabularyService = folderVocabularyService;
    }

    @GetMapping("/review/due")
    public ResponseEntity<List<FlashCardResponse>> getDueFlashCards(
            @RequestParam UUID accountId,
            @RequestParam(required = false) UUID folderId) {
        if (folderId != null) {
            return ResponseEntity.ok(flashCardService.getDueFlashCardsByFolder(accountId, folderId));
        }
        return ResponseEntity.ok(flashCardService.getDueFlashCards(accountId));
    }

    // 2. Lấy số lượng FlashCard đến hạn ôn tập
    @GetMapping("/review/due/count")
    public ResponseEntity<Map<String,Long>> countDueFlashCards(@RequestParam UUID accountId) {
        long dueCount = flashCardService.getDueFlashCards(accountId).size();
        return ResponseEntity.ok(Map.of("dueCount", dueCount));
    }

    @PostMapping("/{cardId}/review")
    public ResponseEntity<FlashCardResponse> reviewFlashCard(
            @RequestParam UUID accountId,
            @PathVariable UUID cardId,
            @Valid @RequestBody FlashCardReviewRequest request) {
        return ResponseEntity.ok(flashCardService.reviewFlashCard(accountId, cardId, request));
    }

    @GetMapping("/review/statistics")
    public ResponseEntity<VocabularyStatisticsResponse> getReviewStatistics(@RequestParam UUID accountId) {
        return ResponseEntity.ok(folderVocabularyService.getFolderStatistics(accountId));
    }
}