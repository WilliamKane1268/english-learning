package com.englishlearning.questionoption.controller;

import com.englishlearning.questionoption.dto.request.QuestionOptionCreateRequest;
import com.englishlearning.questionoption.dto.request.QuestionOptionUpdateRequest;
import com.englishlearning.questionoption.dto.response.QuestionOptionResponse;
import com.englishlearning.questionoption.service.QuestionOptionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
public class QuestionOptionController {

    private final QuestionOptionService questionOptionService;

    public  QuestionOptionController(QuestionOptionService questionOptionService) {
        this.questionOptionService = questionOptionService;
    }

    @GetMapping("/questions/{questionId}/options")
    public ResponseEntity<List<QuestionOptionResponse>> getOptionsByQuestionId(@PathVariable UUID questionId) {
        return ResponseEntity.ok(questionOptionService.getOptionByQuestionId(questionId));
    }

    @PostMapping("/questions/{questionId}/options")
    public ResponseEntity<QuestionOptionResponse> addOption(@PathVariable UUID questionId,@RequestBody QuestionOptionCreateRequest request){
        return ResponseEntity.ok(questionOptionService.addOption(questionId, request));
    }

    @PutMapping("/options/{optionId}")
    public ResponseEntity<QuestionOptionResponse> updateOption(@PathVariable UUID optionId,@RequestBody QuestionOptionUpdateRequest request){
        return ResponseEntity.ok(questionOptionService.updateOption(optionId, request));
    }

    @DeleteMapping("/options/{optionId}")
    public ResponseEntity<Void> deleteOption(@PathVariable UUID optionId){
        questionOptionService.deleteOption(optionId);
        return  ResponseEntity.noContent().build();
    }

    /*
    9. `POST /api/v1/admin/questions/{questionId}/options` – Thêm phương án.

10. `PUT /api/v1/admin/options/{optionId}` – Cập nhật phương án.

11. `DELETE /api/v1/admin/options/{optionId}` – Xóa phương án.
     */
}
