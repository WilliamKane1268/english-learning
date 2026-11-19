package com.englishlearning.testresult.controller;

import com.englishlearning.testresult.dto.request.SubmitTestRequest;
import com.englishlearning.testresult.dto.response.TestAttemptResponse;
import com.englishlearning.testresult.dto.response.TestResultResponse;
import com.englishlearning.testresult.service.TestAttemptService;

import java.util.List;
import java.util.UUID;

import com.englishlearning.useranswer.dto.response.UserAnswerResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/tests/{testId}/attempts")
public class TestAttempController {

    private final TestAttemptService testAttemptService;

    public TestAttempController(TestAttemptService testAttemptService){
        this.testAttemptService = testAttemptService;
    }

    @PostMapping
    public ResponseEntity<TestAttemptResponse> startTest(@PathVariable UUID testId, @RequestParam UUID accountId ){
        TestAttemptResponse  testAttemptResponse = testAttemptService.startTest(testId, accountId);
        return ResponseEntity.status(201).body(testAttemptResponse);
    }

    @GetMapping("/{resultId}")
    public ResponseEntity<TestAttemptResponse> getTestAttempt(@PathVariable UUID testId, @PathVariable UUID resultId, @RequestParam UUID accountId){
        return ResponseEntity.ok(testAttemptService.getTestAttempt(testId,resultId,accountId));
    }

    @PutMapping("/{resultId}/answers")
    public ResponseEntity<List<UserAnswerResponse>> saveAnswers(@PathVariable UUID testId, @PathVariable UUID resultId, @Valid @RequestBody SubmitTestRequest request, @RequestParam UUID accountId){
        return ResponseEntity.ok(testAttemptService.saveMultipleAnswers(resultId, request, accountId));

    }

    @PostMapping("/{resultId}/submit")
    public ResponseEntity<TestResultResponse> submitTest(@PathVariable UUID testId, @PathVariable UUID resultId, @RequestBody(required = false) SubmitTestRequest request, @RequestParam UUID accountId){
        return ResponseEntity.ok(testAttemptService.submitTest(resultId, request, accountId));
    }


}
