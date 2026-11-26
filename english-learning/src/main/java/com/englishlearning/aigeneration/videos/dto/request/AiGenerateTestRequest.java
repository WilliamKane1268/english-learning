package com.englishlearning.aigeneration.videos.dto.request;

import com.englishlearning.common.enums.QuestionType;
import com.englishlearning.common.enums.SkillType;
import com.englishlearning.common.enums.TestLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;


public class AiGenerateTestRequest {

    @NotBlank
    @NotNull
    private String youtubeUrl;

    @NotNull
    private String title;

    @NotNull
    private SkillType skillType;

    @NotNull
    private TestLevel testLevel;

    @NotNull
    private int questionCount;

    @NotBlank
    private QuestionType questionType;

    public String getYoutubeUrl() {
        return youtubeUrl;
    }

    public void setYoutubeUrl(String youtubeUrl) {
        this.youtubeUrl = youtubeUrl;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public SkillType getSkillType() {
        return skillType;
    }

    public void setSkillType(SkillType skillType) {
        this.skillType = skillType;
    }

    public TestLevel getTestLevel() {
        return testLevel;
    }

    public void setTestLevel(TestLevel testLevel) {
        this.testLevel = testLevel;
    }

    public int getQuestionCount() {
        return questionCount;
    }

    public void setQuestionCount(int questionCount) {
        this.questionCount = questionCount;
    }

    public QuestionType getQuestionType() {
        return questionType;
    }

    public void setQuestionType(QuestionType questionType) {
        this.questionType = questionType;
    }
}
