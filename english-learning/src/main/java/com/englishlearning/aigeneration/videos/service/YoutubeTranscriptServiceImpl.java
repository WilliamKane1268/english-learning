package com.englishlearning.aigeneration.videos.service;

import com.englishlearning.common.exception.AiGenerationException;
import io.github.thoroldvix.api.*;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.util.InvalidPropertiesFormatException;


@Service
public class YoutubeTranscriptServiceImpl implements YoutubeTranscriptService {

    private final YoutubeTranscriptApi youtubeTranscriptApi = TranscriptApiFactory.createDefault();

    public String getYoutubeIdFromUrl(String url) {
        if (url == null || url.isEmpty()) {
            throw new IllegalArgumentException("YouTube URL cannot be blank");
        }
        // Link rút gọn: https://youtu.be/VIDEO_ID
        if (url.contains("youtu.be/")) {
            url = url.substring(url.indexOf("youtu.be/") + 9);
        }
        // Link watch: https://youtube.com/watch?v=VIDEO_ID
        else if (url.contains("v=")) {
            url = url.substring(url.indexOf("v=") + 2);
        }
        // Link embed, shorts, live
        else if (url.matches(".*youtube\\.com/(embed|shorts|live)/.*")) {
            url = url.substring(url.lastIndexOf("/") + 1);
        } else {
            throw new IllegalArgumentException("Invalid YouTube URL format: " + url);
        }
        // Loại bỏ các tham số phía sau (?t=, &list=...)
        if (url.contains("&")) {
            url = url.substring(0, url.indexOf("&"));
        }
        if (url.contains("?")) {
            url = url.substring(0, url.indexOf("?"));
        }
        // YouTube Video ID thường có 11 ký tự
        if (url.length() != 11) {
            throw new IllegalArgumentException("Invalid YouTube video ID extracted from URL: " + url);
        }
        return url;
    }

    public String getYoutubeTranscript(String id) {
        try {
            TranscriptList transcriptList = youtubeTranscriptApi.listTranscripts(id);
            for (Transcript transcript : transcriptList) {
                // Lấy nội dung phụ đề
                TranscriptContent content = transcript.fetch();
                // Chuyển thành văn bản thuần
                TranscriptFormatter formatter = TranscriptFormatters.textFormatter();
                String transcriptContent = formatter.format(content);
                // Gộp các dòng thành một chuỗi duy nhất
                transcriptContent = transcriptContent.replaceAll("\\s+", " ").trim();
                System.out.println(transcriptContent);
                return transcriptContent;
            }
            return "";
        } catch (AiGenerationException e) {
            throw e;
        } catch (Exception e) {
            throw new AiGenerationException("Failed to extract YouTube transcript: " + e.getMessage());
        }
    }
}