package com.englishlearning.aigeneration.videos.dto;

import com.englishlearning.test.dto.request.TestCreateRequest;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;
@JsonIgnoreProperties(ignoreUnknown = true)
public class AiGenTestDto {
    private TestCreateRequest test;
    private List<AiGenTestContentDto> contents;

    public TestCreateRequest getTest() {
        return test;
    }

    public void setTest(TestCreateRequest test) {
        this.test = test;
    }

    public List<AiGenTestContentDto> getContents() {
        return contents;
    }

    public void setContents(List<AiGenTestContentDto> contents) {
        this.contents = contents;
    }
}
