package com.englishlearning.aigeneration.common.prompt;

import com.englishlearning.aigeneration.documents.dto.request.AiGenerateDocumentTestRequest;
import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;

public interface AiPromptBuilder {
    String createTestPrompt(AiGenerateTestRequest request, String transcript);

    String createDocumentTestPrompt(AiGenerateDocumentTestRequest request, boolean needAiExtractPassage);
}