package com.englishlearning.vocabulary.controller;

import com.englishlearning.vocabulary.dto.request.FlashCardCreateRequest;
import com.englishlearning.vocabulary.dto.request.FlashCardUpdateRequest;
import com.englishlearning.vocabulary.dto.response.FlashCardResponse;
import com.englishlearning.vocabulary.service.FlashCardService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/flashcards/folders/{folderId}/cards")
public class FlashCardController {

    private final FlashCardService flashCardService;

    public FlashCardController(FlashCardService flashCardService) {
        this.flashCardService = flashCardService;
    }

    @PostMapping()
    public ResponseEntity<FlashCardResponse> createFlashCard(@RequestParam UUID accountId, @PathVariable UUID folderId,@Valid @RequestBody FlashCardCreateRequest request){
        return ResponseEntity.status(201).body(flashCardService.createFlashCard(accountId,folderId,request));
    }

    @PutMapping("/{cardId}")
    public ResponseEntity<FlashCardResponse> updateFlashCard(@RequestParam UUID accountId, @PathVariable UUID folderId, @PathVariable UUID cardId, @Valid @RequestBody FlashCardUpdateRequest request){
        return ResponseEntity.status(200).body(flashCardService.updateFlashCard(accountId, folderId, cardId, request));
    }

    @DeleteMapping("/{cardId}")
    public ResponseEntity<Void> deleteFlashCard(@RequestParam UUID accountId,@PathVariable UUID cardId){
        flashCardService.deleteFlashCard(accountId, cardId);
        return ResponseEntity.status(204).body(null);
    }

    @PatchMapping("/{cardId}/move")
    public ResponseEntity<FlashCardResponse> moveFlashCard(
            @RequestParam UUID accountId,
            @PathVariable UUID cardId,
            @RequestParam UUID targetFolderId){
        return ResponseEntity.status(200).body(flashCardService.moveFlashCard(accountId, cardId, targetFolderId));
    }

    @GetMapping("/search")
    public ResponseEntity<List<FlashCardResponse>> searchFlashCard(@RequestParam UUID accountId, @PathVariable UUID folderId, @RequestParam(required = false) String keyword){
        return ResponseEntity.status(200).body(flashCardService.searchFlashCard(accountId, folderId, keyword));
    }

    @GetMapping("/{cardId}")
    public ResponseEntity<FlashCardResponse> getFlashCard(@RequestParam UUID accountId, @PathVariable UUID cardId){
        return ResponseEntity.status(200).body(flashCardService.getFlashCardById(accountId, cardId));
    }

    @GetMapping
    public ResponseEntity<List<FlashCardResponse>> getAllFlashCards(@RequestParam UUID accountId, @PathVariable UUID folderId){
        return ResponseEntity.status(200).body(flashCardService.getFlashCardByFolder(accountId, folderId));
    }

}
