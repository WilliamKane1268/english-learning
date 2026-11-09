package com.englishlearning.test.dto.request;

import com.englishlearning.common.enums.AccessLevel;
import com.englishlearning.common.enums.SkillType;
import com.englishlearning.common.enums.TestLevel;
import jakarta.validation.constraints.NotBlank;

import javax.swing.border.TitledBorder;

public class TestCreateRequest {
    @NotBlank(message = "Title of test can not be blank")
    private String title;

    private String description;

    private SkillType skillType;

    private AccessLevel accessLevel;

    private Integer durationMinutes;

    private TestLevel testLevel;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public SkillType getSkillType() {
        return skillType;
    }

    public void setSkillType(SkillType skillType) {
        this.skillType = skillType;
    }

    public AccessLevel getAccessLevel() {
        return accessLevel;
    }

    public void setAccessLevel(AccessLevel accessLevel) {
        this.accessLevel = accessLevel;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public TestLevel getTestLevel() {
        return testLevel;
    }

    public void setTestLevel(TestLevel testLevel) {
        this.testLevel = testLevel;
    }
}
