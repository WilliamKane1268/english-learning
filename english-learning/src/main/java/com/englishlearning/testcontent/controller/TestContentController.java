package com.englishlearning.testcontent.controller;

import com.englishlearning.testcontent.dto.request.TestContentCreateRequest;
import com.englishlearning.testcontent.dto.request.TestContentUpdateRequest;
import com.englishlearning.testcontent.dto.response.TestContentResponse;
import com.englishlearning.testcontent.service.TestContentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class TestContentController {

    private final TestContentService testContentService;

    public TestContentController(TestContentService testContentService) {
        this.testContentService = testContentService;
    }

    @PostMapping("/tests/contents/{testId}")
    public ResponseEntity<TestContentResponse> addContentToTest(@PathVariable("testId") UUID testId, @RequestBody TestContentCreateRequest request) {
        return ResponseEntity.ok(testContentService.addContentToTest(testId,request));
    }

    @PutMapping("/contents/{contentId}")
    public ResponseEntity<TestContentResponse> updateTestContent(@PathVariable("contentId") UUID contentId, @RequestBody TestContentUpdateRequest request) {
        return ResponseEntity.ok(testContentService.updateTestContent(contentId,request));
    }

    @DeleteMapping("/contents/{contentId}")
    public ResponseEntity<Void>  deleteTestContent(@PathVariable("contentId") UUID contentId) {
        testContentService.deleteTestContent(contentId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/tests/contents/{testId}")
    public ResponseEntity<List<TestContentResponse>> getContentsByTestId (@PathVariable("testId") UUID testId) {
        return ResponseEntity.ok(testContentService.getContentsByTestId(testId));
    }
}
