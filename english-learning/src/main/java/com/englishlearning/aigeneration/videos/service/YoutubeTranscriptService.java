package com.englishlearning.aigeneration.videos.service;

import java.util.InvalidPropertiesFormatException;

public interface YoutubeTranscriptService {
    String getYoutubeIdFromUrl(String url);
    String getYoutubeTranscript(String id);
}
