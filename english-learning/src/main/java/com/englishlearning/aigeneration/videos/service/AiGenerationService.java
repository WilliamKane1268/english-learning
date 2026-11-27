package com.englishlearning.aigeneration.videos.service;

import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;
import com.englishlearning.test.dto.response.TestResponse;

public interface AiGenerationService {
    TestResponse generate(AiGenerateTestRequest request);
}
