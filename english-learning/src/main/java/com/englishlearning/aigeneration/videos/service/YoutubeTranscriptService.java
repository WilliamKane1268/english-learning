package com.englishlearning.aigeneration.videos.service;

public interface YoutubeTranscriptService {
    String getYoutubeIdFromUrl(String url);
    String getYoutubeTranscript(String id);
}
