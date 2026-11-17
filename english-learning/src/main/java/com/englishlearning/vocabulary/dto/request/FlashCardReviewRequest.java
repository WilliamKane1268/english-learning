package com.englishlearning.vocabulary.dto.request;

import com.englishlearning.common.enums.ReviewQuality;
import jakarta.validation.constraints.NotNull;

public class FlashCardReviewRequest {
    @NotNull(message = "Mức độ ghi nhớ không được để trống")
    private ReviewQuality quality;
}
