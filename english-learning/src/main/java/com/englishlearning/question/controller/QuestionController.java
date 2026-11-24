package com.englishlearning.question.controller;

import com.englishlearning.question.dto.request.QuestionCreateRequest;
import com.englishlearning.question.dto.request.QuestionUpdateRequest;
import com.englishlearning.question.dto.response.QuestionResponseWithAnswer;
import com.englishlearning.question.dto.response.QuestionResponseWithoutAnswer;
import com.englishlearning.question.service.QuestionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @PostMapping("/contents/{contentId}/questions")
    public ResponseEntity<QuestionResponseWithAnswer> createQuestion(@PathVariable("contentId") UUID contentId, @RequestBody QuestionCreateRequest request) {
        return ResponseEntity.ok().body(questionService.createQuestion(contentId, request));
    }

    @PutMapping("/admin/questions/{questionId}")
    public ResponseEntity<QuestionResponseWithAnswer> updateQuestion(@PathVariable("questionId") UUID questionId, @RequestBody QuestionUpdateRequest request) {
        return ResponseEntity.ok().body(questionService.updateQuestion(questionId, request));
    }

    @DeleteMapping("admin/questions/{questionId}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable("questionId") UUID questionId) {
        questionService.deleteQuestion(questionId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/contents/{contentId}/questions")
    public ResponseEntity<List<QuestionResponseWithoutAnswer>> getQuestionsByContentId(@PathVariable("contentId") UUID contentId) {
        return ResponseEntity.ok().body(questionService.getQuestionsByContentId(contentId));
    }

    @GetMapping("/questions/{questionId}")
    public ResponseEntity<QuestionResponseWithAnswer> getQuestionById(
            @PathVariable("questionId") UUID questionId) {
        return ResponseEntity.ok(questionService.getQuestionById(questionId));
    }

    @PutMapping("/contents/{contentId}/questions/reorder")
    public ResponseEntity<Void> reorderQuestions(
            @PathVariable("contentId") UUID contentId,
            @RequestBody List<UUID> questionIds) {

        questionService.reorderQuestions(contentId, questionIds);
        return ResponseEntity.noContent().build();
    }


    /*
    5. `POST /api/v1/admin/contents/questions/{contentId}` – Thêm câu hỏi.

6. `PUT /api/v1/admin/questions/{questionId}` – Cập nhật câu hỏi.

7. `DELETE /api/v1/admin/questions/{questionId}` – Xóa câu hỏi.

8. `GET /api/v1/contents/questions/{contentId}` – Lấy danh sách câu hỏi.
     */
}
