package com.englishlearning.test.controller;

import com.englishlearning.test.dto.request.TestCreateRequest;
import com.englishlearning.test.dto.request.TestFilterRequest;
import com.englishlearning.test.dto.request.TestUpdateRequest;
import com.englishlearning.test.dto.response.TestResponse;
import com.englishlearning.test.dto.response.TestSummaryResponse;
import com.englishlearning.test.service.TestService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class TestController {

    private final TestService testService;

    public TestController(TestService testService) {
        this.testService = testService;
    }

    @GetMapping("/tests")
    public ResponseEntity<Page<TestSummaryResponse>> getAllTests(Pageable pageable){
        return ResponseEntity.ok(testService.getAllTests(pageable));
    }

    @GetMapping("/tests/{testId}")
    public ResponseEntity<TestResponse> getTestById(@PathVariable("testId") UUID testId){
        return  ResponseEntity.ok(testService.getTestById(testId));
    }

    @GetMapping("/tests/filter")
    public ResponseEntity<Page<TestSummaryResponse>> filterTest(
            @ModelAttribute TestFilterRequest filterRequest,
            Pageable pageable
    ) {
        return ResponseEntity.ok(testService.filterTests(filterRequest, pageable));
    }


    @GetMapping("/tests/search")
    public ResponseEntity<Page<TestSummaryResponse>> searchTest(
            @RequestParam("keyword") String keyword,
            Pageable pageable
    ){
        return ResponseEntity.ok(testService.searchTests(keyword, pageable));
    }

    @PostMapping("/admin/tests")
    public ResponseEntity<TestResponse> createTest(@Valid @RequestBody TestCreateRequest request){
        return ResponseEntity.status(HttpStatus.CREATED).body(testService.createTest(request));
    }

    @PutMapping("/admin/tests/{testId}")
    public ResponseEntity<TestResponse> updateTest(@PathVariable("testId") UUID testId, @Valid @RequestBody TestUpdateRequest request){
        return ResponseEntity.ok(testService.updateTest(testId, request));
    }

    @DeleteMapping("/admin/tests/{testId}")
    public ResponseEntity<Void> deleteTest(@PathVariable("testId") UUID testId){
        testService.deleteTest(testId);
        return ResponseEntity.noContent().build();
    }
}
