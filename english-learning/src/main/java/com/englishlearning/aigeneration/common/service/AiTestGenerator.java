package com.englishlearning.aigeneration.common.service;

import com.englishlearning.aigeneration.common.dto.AiGenTestDto;
import com.englishlearning.aigeneration.documents.dto.request.AiGenerateDocumentTestRequest;
import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;

public interface AiTestGenerator {
    AiGenTestDto generate(String transcript, AiGenerateTestRequest request);
    AiGenTestDto generate(byte[] fileBytes, String mimeType, AiGenerateDocumentTestRequest request, boolean needAiExtractPassage);
}
