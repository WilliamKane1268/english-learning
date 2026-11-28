package com.englishlearning.aigeneration.documents.controller;

import com.englishlearning.aigeneration.documents.dto.request.AiGenerateDocumentTestRequest;
import com.englishlearning.aigeneration.documents.service.AiDocumentGenerationService;
import com.englishlearning.test.dto.response.TestResponse;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/ai/documents")
public class AiDocumentGenerationController {

    private final AiDocumentGenerationService aiDocumentGenerationService;

    public AiDocumentGenerationController(AiDocumentGenerationService aiDocumentGenerationService) {
        this.aiDocumentGenerationService = aiDocumentGenerationService;
    }

    @PostMapping(value = "/generate-test", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<TestResponse> createTestFromPdf(
            @RequestPart("file") MultipartFile file,
            @Valid @ModelAttribute AiGenerateDocumentTestRequest request
    ) {
        return ResponseEntity.ok(aiDocumentGenerationService.generate(file, request));
    }
}