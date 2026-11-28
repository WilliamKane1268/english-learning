package com.englishlearning.aigeneration.common.provider;

public interface AiProvider {
    String generateTest(String prompt);
    String generateTest(String prompt, byte[] fileData, String mimeType);
}
