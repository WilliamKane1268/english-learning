package com.englishlearning.testcontent.service;

import com.englishlearning.test.repository.TestRepository;
import com.englishlearning.testcontent.dto.request.TestContentCreateRequest;
import com.englishlearning.testcontent.dto.request.TestContentUpdateRequest;
import com.englishlearning.testcontent.dto.response.TestContentResponse;
import com.englishlearning.testcontent.mapper.TestContentMapper;
import com.englishlearning.testcontent.repository.TestContentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
public interface TestContentService {

    TestContentResponse addContentToTest(UUID testId, TestContentCreateRequest request);
    TestContentResponse updateTestContent(UUID testId, TestContentUpdateRequest request);
    void deleteTestContent(UUID testId);
    List<TestContentResponse> getContentsByTestId(UUID testId);
}
