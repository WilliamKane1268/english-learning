package com.englishlearning.vocabulary.review;

import com.englishlearning.common.enums.ReviewQuality;
import com.englishlearning.vocabulary.dto.response.FlashCardReviewResponse;
import com.englishlearning.vocabulary.entity.FlashCard;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class ReviewScheduleCalculator {

    public FlashCard updateSchedule(FlashCard card, ReviewQuality reviewQuality ){
        if (card == null) {
            throw new IllegalArgumentException("FlashCard must not be null");
        }
        if (reviewQuality == null) {
            throw new IllegalArgumentException("ReviewQuality must not be null");
        }
        LocalDateTime now = LocalDateTime.now();
        int currentInterval = (card.getIntervalDays() != null) ? card.getIntervalDays() : 0;
        int currentReviewCount = (card.getReviewCount() != null) ? card.getReviewCount() : 0;
        int newInterval = 0;
        LocalDateTime nextReviewAt = LocalDateTime.MIN;
        switch(reviewQuality){
            case ReviewQuality.AGAIN -> {
                // Không nhớ: học lại sau 10 phút
                newInterval = 0;
                nextReviewAt = now.plusMinutes(10);
            }

            case ReviewQuality.HARD -> {
                // Nhớ khó: tăng nhẹ khoảng cách ôn tập
                newInterval = currentInterval == 0
                        ? 1
                        : Math.max(1, (int) Math.round(currentInterval * 1.2));

                nextReviewAt = now.plusDays(newInterval);
            }

            case ReviewQuality.MEDIUM -> {
                // Nhớ ở mức trung bình
                newInterval = currentInterval == 0
                        ? 2
                        : Math.max(1, (int) Math.round(currentInterval * 1.5));

                nextReviewAt = now.plusDays(newInterval);
            }

            case ReviewQuality.GOOD -> {
                // Nhớ tốt: tăng khoảng cách đáng kể
                newInterval = currentInterval == 0
                        ? 3
                        : Math.max(1, (int) Math.round(currentInterval * 2.0));

                nextReviewAt = now.plusDays(newInterval);
            }

            case ReviewQuality.EASY -> {
                // Nhớ rất dễ: tăng khoảng cách mạnh
                newInterval = currentInterval == 0
                        ? 7
                        : Math.max(1, (int) Math.round(currentInterval * 2.5));

                nextReviewAt = now.plusDays(newInterval);
            }
        }
        card.setIntervalDays(newInterval);
        card.setNextReviewAt(nextReviewAt);
        card.setReviewCount(currentReviewCount + 1);
        card.setLastReviewAt(LocalDateTime.now());
        return card;
    }

}
