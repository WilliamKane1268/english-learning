package com.englishlearning.testresult.service;

import com.englishlearning.testresult.dto.response.TestResultDetailResponse;
import com.englishlearning.testresult.dto.response.TestResultResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.UUID;

public interface TestResultService {
     TestResultResponse getTestResultSummary(UUID testId, UUID resultId, UUID accountId);
     TestResultDetailResponse getTestResultDetailResponse(UUID testId, UUID resultId, UUID accountId);
     Page<TestResultResponse> getMyTestResults (UUID accountId, UUID testId, LocalDateTime fromDate, LocalDateTime toDate, Pageable pageable);
     TestResultDetailResponse getMyTestResultById(UUID resultId, UUID accountId);
     Page<TestResultResponse> getTestResultsForAdmin(UUID testId, Pageable pageable);
}
