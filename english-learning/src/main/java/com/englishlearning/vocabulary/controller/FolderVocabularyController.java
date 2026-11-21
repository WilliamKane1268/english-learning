package com.englishlearning.vocabulary.controller;

import com.englishlearning.vocabulary.dto.request.FolderCreateRequest;
import com.englishlearning.vocabulary.dto.request.FolderUpdateRequest;
import com.englishlearning.vocabulary.dto.response.FolderDetailResponse;
import com.englishlearning.vocabulary.dto.response.FolderResponse;
import com.englishlearning.vocabulary.dto.response.VocabularyStatisticsResponse;
import com.englishlearning.vocabulary.mapper.FolderVocabularyMapper;
import com.englishlearning.vocabulary.service.FolderVocabularyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/flashcards")
public class FolderVocabularyController {

    private final FolderVocabularyService folderVocabularyService;
    private final FolderVocabularyMapper folderVocabularyMapper;

    public FolderVocabularyController(FolderVocabularyService folderVocabularyService, FolderVocabularyMapper folderVocabularyMapper) {
        this.folderVocabularyService = folderVocabularyService;
        this.folderVocabularyMapper = folderVocabularyMapper;
    }

    @PostMapping("/folders")
    public ResponseEntity<FolderResponse> createFolder(@RequestParam UUID accountId, @Valid @RequestBody FolderCreateRequest request){
        return ResponseEntity.status(201).body(folderVocabularyService.createFolder(accountId, request));
    }

    @PutMapping("/folders/{folderId}")
    public ResponseEntity<FolderResponse> updateFolder(@RequestParam UUID accountId, @PathVariable UUID folderId, @Valid @RequestBody FolderUpdateRequest request){
        return ResponseEntity.ok(folderVocabularyService.updateFolder(accountId, folderId, request));
    }

    @DeleteMapping("/folders/{folderId}")
    public ResponseEntity<Void> deleteFolder(@RequestParam UUID accountId, @PathVariable UUID folderId){
        folderVocabularyService.deleteFolder(accountId, folderId);
        return ResponseEntity.ok().build();
    }

    @GetMapping
    public ResponseEntity<List<FolderResponse>> getAllFoldersByAccount(@RequestParam UUID accountId){
        return ResponseEntity.ok(folderVocabularyService.getAllFoldersByAccount(accountId));
    }

    @GetMapping("/folders/{folderId}")
    public ResponseEntity<FolderDetailResponse> getFolderById(@RequestParam UUID accountId, @PathVariable UUID folderId){
        return ResponseEntity.ok(folderVocabularyService.getFolderById(accountId, folderId));
    }

    @GetMapping("/statistics")
    public ResponseEntity<VocabularyStatisticsResponse> getFolderStatistics(@RequestParam UUID accountId){
        return ResponseEntity.ok(folderVocabularyService.getFolderStatistics(accountId));
    }

}
