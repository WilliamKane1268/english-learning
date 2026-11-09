package com.englishlearning.test.dto.response;

import com.englishlearning.common.enums.AccessLevel;
import com.englishlearning.common.enums.SkillType;
import com.englishlearning.common.enums.TestLevel;

import java.time.LocalDateTime;
import java.util.UUID;

public class TestResponse {
    private UUID id;
    private String title;
    private String description;
    private SkillType skillType;
    private AccessLevel accessLevel;
    private Integer durationMinutes;
    private TestLevel testLevel;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
