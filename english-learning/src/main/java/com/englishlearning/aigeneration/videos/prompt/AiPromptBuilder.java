package com.englishlearning.aigeneration.videos.prompt;

import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;

public interface AiPromptBuilder {
    String createTestPrompt(AiGenerateTestRequest request, String transcript);
}
