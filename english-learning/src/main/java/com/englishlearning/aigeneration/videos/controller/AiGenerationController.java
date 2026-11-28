package com.englishlearning.aigeneration.videos.controller;

import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;
import com.englishlearning.aigeneration.videos.service.AiGenerationVideoService;
import com.englishlearning.test.dto.response.TestResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class AiGenerationController {
    private final AiGenerationVideoService aiGenerationService;

    public AiGenerationController(AiGenerationVideoService aiGenerationService) {
        this.aiGenerationService = aiGenerationService;
    }

    @PostMapping("/ai/videos/generate-test")
    public ResponseEntity<TestResponse> createTestWithAI(@Valid @RequestBody AiGenerateTestRequest request){
        return  ResponseEntity.ok(aiGenerationService.generate(request));
    }
}
