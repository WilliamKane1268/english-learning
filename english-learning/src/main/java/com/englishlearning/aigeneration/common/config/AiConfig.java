package com.englishlearning.aigeneration.common.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "ai.gemini")
public class AiConfig {
    private String apiKey;
    private String model = "gemini-2.5-flash";
    private int maxTranscriptLength = 20000;
    private int maxOutputTokens = 8192;
    private int timeoutSeconds = 60;

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public int getMaxTranscriptLength() {
        return maxTranscriptLength;
    }

    public void setMaxTranscriptLength(int maxTranscriptLength) {
        this.maxTranscriptLength = maxTranscriptLength;
    }

    public int getMaxOutputTokens() {
        return maxOutputTokens;
    }

    public void setMaxOutputTokens(int maxOutputTokens) {
        this.maxOutputTokens = maxOutputTokens;
    }

    public int getTimeoutSeconds() {
        return timeoutSeconds;
    }

    public void setTimeoutSeconds(int timeoutSeconds) {
        this.timeoutSeconds = timeoutSeconds;
    }
}
