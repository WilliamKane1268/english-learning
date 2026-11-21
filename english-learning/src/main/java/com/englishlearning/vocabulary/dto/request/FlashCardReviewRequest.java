package com.englishlearning.vocabulary.dto.request;

import com.englishlearning.common.enums.ReviewQuality;
import jakarta.validation.constraints.NotNull;

public class FlashCardReviewRequest {
    @NotNull(message = "Mức độ ghi nhớ không được để trống")
    private ReviewQuality quality;

    public ReviewQuality getQuality() {
        return quality;
    }

    public void setQuality(ReviewQuality quality) {
        this.quality = quality;
    }
}
