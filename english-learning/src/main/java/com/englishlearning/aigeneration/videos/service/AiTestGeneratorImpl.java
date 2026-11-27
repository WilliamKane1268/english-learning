package com.englishlearning.aigeneration.videos.service;

import com.englishlearning.aigeneration.videos.dto.AiGenTestDto;
import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;
import com.englishlearning.aigeneration.videos.prompt.AiPromptBuilder;
import com.englishlearning.aigeneration.videos.provider.AiProvider;
import com.englishlearning.aigeneration.videos.validator.AiTestValidator;
import com.englishlearning.common.exception.AiGenerationException;
import com.englishlearning.test.entity.Test;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

@Service
public class AiTestGeneratorImpl implements AiTestGenerator {

    private final AiProvider aiProvider;
    private final ObjectMapper objectMapper;
    private final AiPromptBuilder aiPromptBuilder;

    public AiTestGeneratorImpl(AiProvider aiProvider, AiTestGenerator aiTestGenerator, ObjectMapper objectMapper, AiPromptBuilder aiPromptBuilder){
        this.aiProvider = aiProvider;
        this.objectMapper = objectMapper;
        this.aiPromptBuilder = aiPromptBuilder;
    }

    @Override
    public AiGenTestDto generate(String transcript, AiGenerateTestRequest request) {
        String prompt = aiPromptBuilder.createTestPrompt(request, transcript);
        String aiJson = aiProvider.generateTest(prompt);

        AiGenTestDto genTestDto;
        try {
            // Parse JSON thành bộ DTO vỏ bọc thay vì Entity Test
            genTestDto = objectMapper.readValue(aiJson, AiGenTestDto.class);
        } catch (JacksonException e) {
            throw new AiGenerationException("Cannot parse AI response: " + e.getMessage());
        }

        // Validate dữ liệu trước khi đưa đi lưu
        AiTestValidator aiTestValidator = new AiTestValidator();
        aiTestValidator.validate(genTestDto, request.getQuestionCount());
        return genTestDto;
    }
}
