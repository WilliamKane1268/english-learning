package com.englishlearning.aigeneration.videos.provider;

import com.englishlearning.aigeneration.videos.config.AiConfig;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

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

    public String generateTest(String prompt){
        String response = restClient.post()
                .uri("/models/{model}:generateContent",
                        aiConfig.getModel())
                .header("x-goog-api-key", aiConfig.getApiKey())
                .body(Map.of(
                        "contents", List.of(
                                Map.of("parts", List.of(
                                        Map.of("text", prompt)
                                ))
                        ),
                        "generationConfig", Map.of(
                                "responseMimeType", "application/json",
                                "maxOutputTokens", aiConfig.getMaxOutputTokens()
                        )
                ))
                .retrieve()
                .body(String.class);

        // Trích xuất text bên trong response của Gemini.
        System.out.println(response);
        return extractText(response);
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

