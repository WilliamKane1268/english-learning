package com.englishlearning.testresult.controller;

import com.englishlearning.testresult.dto.response.TestHistoryResponse;
import com.englishlearning.testresult.dto.response.TestResultDetailResponse;
import com.englishlearning.testresult.dto.response.TestResultResponse;
import com.englishlearning.testresult.service.TestResultService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class TestResultController {

    private final TestResultService testResultService;

    public TestResultController(TestResultService testResultService){
        this.testResultService = testResultService;
    }

    @GetMapping("/tests/{testId}/results/{resultId}")
    public ResponseEntity<TestResultResponse> getTestResultSummary(@PathVariable UUID testId, @PathVariable UUID resultId, @RequestParam UUID accountId){
        return ResponseEntity.ok(testResultService.getTestResultSummary(testId, resultId, accountId));
    }

    @GetMapping("/accounts/me/results")
    public ResponseEntity<Page<TestResultResponse>> getMyTestResults(@RequestParam UUID accountId, @RequestParam(required = false) UUID testId, @RequestParam (required = false)LocalDateTime fromDate, @RequestParam (required = false) LocalDateTime toDate, Pageable pageable){
        return ResponseEntity.ok(testResultService.getMyTestResults(accountId, testId, fromDate, toDate, pageable));
    }

    @GetMapping("/accounts/me/results/{resultId}")
    public ResponseEntity<TestResultDetailResponse> getMyResultById(@PathVariable UUID resultId, @RequestParam UUID accountId){
        return ResponseEntity.ok(testResultService.getMyTestResultById(resultId, accountId));
    }

    @GetMapping("/tests/{testId}/results/{resultId}/details")
    public ResponseEntity<TestResultDetailResponse> getTestResultDetailResponse(@PathVariable UUID testId, @PathVariable UUID resultId, @RequestParam UUID accountId){
        return ResponseEntity.ok(testResultService.getTestResultDetailResponse(testId, resultId, accountId));
    }

    @GetMapping("/admin/tests/{testId}/results")
    public ResponseEntity<Page<TestResultResponse>> getTestResultsForAdmin(@PathVariable UUID testId, Pageable pageable){
        return ResponseEntity.ok(testResultService.getTestResultsForAdmin(testId, pageable));
    }
}
