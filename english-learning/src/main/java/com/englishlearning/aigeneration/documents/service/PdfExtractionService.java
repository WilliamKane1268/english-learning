package com.englishlearning.aigeneration.documents.service;

import org.springframework.web.multipart.MultipartFile;

public interface PdfExtractionService {
    record PdfProcessResult(byte[] fileBytes, String extractedText) {
        public boolean hasEmbeddedText() {
            return extractedText != null && extractedText.length() >= 150;
        }
    }

    PdfProcessResult validateAndInspect(MultipartFile file);
}