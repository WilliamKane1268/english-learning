package com.englishlearning.aigeneration.common.provider;

import com.englishlearning.aigeneration.common.config.AiConfig;
import com.englishlearning.common.exception.AiGenerationException;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;

@Component
public class GeiminiProvider implements AiProvider {

    private final AiConfig aiConfig;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public GeiminiProvider(AiConfig aiConfig, RestClient restClient, ObjectMapper objectMapper){
        this.aiConfig = aiConfig;
        this.restClient = restClient;
        this.objectMapper = objectMapper;
    }

    @Override
    public String generateTest(String prompt) {
        return generateTest(prompt, null, null);
    }

    @Override
    public String generateTest(String prompt, byte[] fileData, String mimeType) {
        List parts = new ArrayList<>();
        parts.add(Map.of("text", prompt));
        // Nếu có file (PDF/ảnh), mã hóa Base64 và đính kèm vào inlineData
        if (fileData != null && fileData.length > 0 && mimeType != null) {
            String base64Data = Base64.getEncoder().encodeToString(fileData);
            parts.add(Map.of(
                    "inlineData", Map.of(
                            "mimeType", mimeType,
                            "data", base64Data
                    )
            ));
        }
        Map<String, Object> requestBody = Map.of(
                "contents", List.of(Map.of("parts", parts)),
                "generationConfig", Map.of(
                        "responseMimeType", "application/json",
                        "maxOutputTokens", aiConfig.getMaxOutputTokens()
                )
        );
        try {
            String response = restClient.post()
                    .uri("/models/{model}:generateContent?key={apiKey}", aiConfig.getModel(), aiConfig.getApiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);
            return extractText(response);
        } catch (RestClientResponseException e) {
            throw new AiGenerationException("Gemini API error (" + e.getStatusCode() + "): " + e.getResponseBodyAsString());
        }
    }

    private String extractText(String response) {
        try {
            JsonNode root = objectMapper.readTree(response);

            JsonNode textNode = root
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text");
            if (textNode.isMissingNode() || !textNode.isTextual()) {
                throw new IllegalStateException(
                        "Gemini không trả về nội dung hợp lệ"
                );
            }
            return textNode.asText();
        } catch (JacksonException e) {
            throw new IllegalStateException(
                    "Không thể đọc response từ Gemini", e
            );
        }
    }

}

