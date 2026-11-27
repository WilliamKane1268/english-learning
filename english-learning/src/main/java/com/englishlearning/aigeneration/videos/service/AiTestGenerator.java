package com.englishlearning.aigeneration.videos.service;

import com.englishlearning.aigeneration.videos.dto.AiGenTestDto;
import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;
import com.englishlearning.test.entity.Test;

public interface AiTestGenerator {
    AiGenTestDto generate(String transcript, AiGenerateTestRequest request);
}
