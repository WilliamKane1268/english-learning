package com.englishlearning.aigeneration.documents.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class PdfExtractionServiceImpl implements PdfExtractionService {

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final int MAX_PAGES = 5;

    @Override
    public PdfProcessResult validateAndInspect(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File PDF không được để trống.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("Dung lượng file PDF tối đa là 10MB.");
        }
        String filename = file.getOriginalFilename();
        if (!"application/pdf".equalsIgnoreCase(file.getContentType())
                && (filename == null || !filename.toLowerCase().endsWith(".pdf"))) {
            throw new IllegalArgumentException("Chỉ hỗ trợ định dạng file .pdf");
        }

        try {
            byte[] bytes = file.getBytes();
            try (PDDocument document = Loader.loadPDF(bytes)) {
                int pageCount = document.getNumberOfPages();
                if (pageCount == 0) {
                    throw new IllegalArgumentException("File PDF không có nội dung.");
                }
                if (pageCount > MAX_PAGES) {
                    throw new IllegalArgumentException("Chỉ hỗ trợ file PDF tối đa " + MAX_PAGES + " trang.");
                }

                PDFTextStripper stripper = new PDFTextStripper();
                String text = stripper.getText(document).replaceAll("\\s+", " ").trim();
                return new PdfProcessResult(bytes, text);
            }
        } catch (IOException e) {
            throw new IllegalArgumentException("Không thể đọc file PDF. File có thể bị hỏng hoặc đặt mật khẩu.", e);
        }
    }
}