package com.englishlearning.aigeneration.documents.service;

import com.englishlearning.aigeneration.documents.dto.request.AiGenerateDocumentTestRequest;
import com.englishlearning.test.dto.response.TestResponse;
import org.springframework.web.multipart.MultipartFile;

public interface AiDocumentGenerationService {
    TestResponse generate(MultipartFile file, AiGenerateDocumentTestRequest request);
}