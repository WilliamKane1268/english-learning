package com.englishlearning.test.service;

import com.englishlearning.test.dto.request.TestCreateRequest;
import com.englishlearning.test.dto.request.TestFilterRequest;
import com.englishlearning.test.dto.request.TestUpdateRequest;
import com.englishlearning.test.dto.response.TestResponse;
import com.englishlearning.test.dto.response.TestSummaryResponse;
import org.hibernate.validator.constraints.CodePointLength;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;

import java.util.UUID;

public interface TestService {

    TestResponse createTest(TestCreateRequest request);
    TestResponse updateTest(UUID uuid, TestUpdateRequest request);
    void deleteTest(UUID uuid);
    TestResponse getTestById(UUID uuid);
    Page<TestSummaryResponse> getAllTests(Pageable pageable);
    Page<TestSummaryResponse> searchTests(String keyword, Pageable pageable);
    Page<TestSummaryResponse> filterTests(TestFilterRequest request, Pageable pageable);


}
