package com.englishlearning.testcontent.mapper;

import com.englishlearning.testcontent.dto.request.TestContentCreateRequest;
import com.englishlearning.testcontent.dto.request.TestContentUpdateRequest;
import com.englishlearning.testcontent.dto.response.TestContentResponse;
import com.englishlearning.testcontent.entity.TestContent;
import org.springframework.stereotype.Component;

@Component
public class TestContentMapper {
    public TestContent toEntity(TestContentCreateRequest testContentCreateRequest){
        TestContent testContent = new TestContent();

        testContent.setTitle(testContentCreateRequest.getTitle());
        testContent.setOrderIndex(testContentCreateRequest.getOrderIndex());
        testContent.setQuestionType(testContentCreateRequest.getQuestionType());
        testContent.setMediaUrl(testContentCreateRequest.getMediaUrl());
        testContent.setPassageContent(testContentCreateRequest.getPassageContent());

        return testContent;
    }

    public TestContentResponse toResponse(TestContent testContent){
        TestContentResponse testContentResponse = new TestContentResponse();

        testContentResponse.setId(testContent.getUuid());
        testContentResponse.setTitle(testContent.getTitle());
        testContentResponse.setOrderIndex(testContent.getOrderIndex());
        testContentResponse.setQuestionType(testContent.getQuestionType());
        testContentResponse.setMediaUrl(testContent.getMediaUrl());
        testContentResponse.setPassageContent(testContent.getPassageContent());

        return testContentResponse;
    }

    public TestContent updateEntity(TestContent testContent, TestContentUpdateRequest testContentUpdateRequest){

        testContent.setTitle(testContentUpdateRequest.getTitle());
        testContent.setOrderIndex(testContentUpdateRequest.getOrderIndex());
        testContent.setQuestionType(testContentUpdateRequest.getQuestionType());
        testContent.setMediaUrl(testContentUpdateRequest.getMediaUrl());
        testContent.setPassageContent(testContentUpdateRequest.getPassageContent());

        return  testContent;
    }
}
