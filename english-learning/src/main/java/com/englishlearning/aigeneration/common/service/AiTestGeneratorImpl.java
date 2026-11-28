package com.englishlearning.aigeneration.common.service;

import com.englishlearning.aigeneration.common.dto.AiGenTestDto;
import com.englishlearning.aigeneration.documents.dto.request.AiGenerateDocumentTestRequest;
import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;
import com.englishlearning.aigeneration.common.prompt.AiPromptBuilder;
import com.englishlearning.aigeneration.common.provider.AiProvider;
import com.englishlearning.aigeneration.common.validator.AiTestValidator;
import com.englishlearning.common.exception.AiGenerationException;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

@Service
public class AiTestGeneratorImpl implements AiTestGenerator {

    private final AiProvider aiProvider;
    private final ObjectMapper objectMapper;
    private final AiPromptBuilder aiPromptBuilder;

    public AiTestGeneratorImpl(AiProvider aiProvider, ObjectMapper objectMapper, AiPromptBuilder aiPromptBuilder){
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

    @Override
    public AiGenTestDto generate(byte[] fileBytes, String mimeType, AiGenerateDocumentTestRequest request, boolean needAiExtractPassage) {
        String prompt = aiPromptBuilder.createDocumentTestPrompt(request, needAiExtractPassage);
        String aiJson = aiProvider.generateTest(prompt, fileBytes, mimeType);
        AiGenTestDto dto;
        try {
            dto = objectMapper.readValue(aiJson, AiGenTestDto.class);
        } catch (JacksonException e) {
            throw new AiGenerationException("Cannot parse AI response from PDF: " + e.getMessage());
        }
        AiTestValidator aiTestValidator = new AiTestValidator();
        aiTestValidator.validate(dto, request.getQuestionCount());
        return dto;
    }
}
