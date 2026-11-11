package com.englishlearning.test.mapper;

import com.englishlearning.test.dto.request.TestCreateRequest;
import com.englishlearning.test.dto.request.TestUpdateRequest;
import com.englishlearning.test.dto.response.TestResponse;
import com.englishlearning.test.dto.response.TestSummaryResponse;
import com.englishlearning.test.entity.Test;
import org.springframework.stereotype.Component;

@Component
public class TestMapper {

    public Test toEntity(TestCreateRequest request){
        Test test = new Test();
        test.setTitle(request.getTitle());
        test.setDescription(request.getDescription());
        test.setSkillType(request.getSkillType());
        test.setAccessLevel(request.getAccessLevel());
        test.setDurationMinutes(request.getDurationMinutes());
        test.setTestLevel(request.getTestLevel());
        return test;
    }

    public TestResponse toResponse(Test test){
        TestResponse testResponse = new TestResponse();
        testResponse.setId(test.getUuid());
        testResponse.setTitle(test.getTitle());
        testResponse.setDescription(test.getDescription());
        testResponse.setSkillType(test.getSkillType());
        testResponse.setAccessLevel(test.getAccessLevel());
        testResponse.setDurationMinutes(test.getDurationMinutes());
        testResponse.setTestLevel(test.getTestLevel());
        testResponse.setCreatedAt(test.getCreatedAt());
        testResponse.setUpdatedAt(test.getUpdatedAt());
        return testResponse;
    }

    public TestSummaryResponse toSummaryResponse(Test test){
        TestSummaryResponse response = new TestSummaryResponse();

        response.setId(test.getUuid());
        response.setTitle(test.getTitle());
        response.setSkillType(test.getSkillType());
        response.setAccessLevel(test.getAccessLevel());
        response.setDurationMinutes(test.getDurationMinutes());
        response.setTestLevel(test.getTestLevel());

        return response;
    }

    public Test updateEntity(Test test, TestUpdateRequest testUpdateRequest){

        test.setTitle(testUpdateRequest.getTitle());
        test.setDescription(testUpdateRequest.getDescription());
        test.setSkillType(testUpdateRequest.getSkillType());
        test.setAccessLevel(testUpdateRequest.getAccessLevel());
        test.setDurationMinutes(testUpdateRequest.getDurationMinutes());
        test.setTestLevel(testUpdateRequest.getTestLevel());

        return test;
    }
}
