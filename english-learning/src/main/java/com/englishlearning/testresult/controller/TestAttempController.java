package com.englishlearning.testresult.controller;

import com.englishlearning.testresult.dto.response.TestAttemptResponse;
import com.englishlearning.testresult.service.TestAttemptService;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/tests/{testId}/attemps")
public class TestAttempController {

    private final TestAttemptService testAttemptService;

    public TestAttempController(TestAttemptService testAttemptService){
        this.testAttemptService = testAttemptService;
    }

    @PostMapping
    public ResponseEntity<TestAttemptResponse> startTest(@PathVariable UUID testId, UUID accountId ){
        TestAttemptResponse  testAttemptResponse = testAttemptService.startTest(testId, accountId);
        return ResponseEntity.status(201).body(testAttemptResponse);
    }

    @GetMapping
    public ResponseEntity<TestAttemptResponse>


}
