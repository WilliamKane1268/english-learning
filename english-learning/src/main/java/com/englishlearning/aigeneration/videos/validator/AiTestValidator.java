package com.englishlearning.aigeneration.videos.validator;


import com.englishlearning.aigeneration.videos.dto.AiGenQuestionDto;
import com.englishlearning.aigeneration.videos.dto.AiGenTestContentDto;
import com.englishlearning.aigeneration.videos.dto.AiGenTestDto;
import com.englishlearning.common.exception.AiGenerationException;
import com.englishlearning.question.dto.request.QuestionCreateRequest;
import com.englishlearning.questionoption.dto.request.QuestionOptionCreateRequest;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
public class AiTestValidator {

    private static final Set<String> VALID_ANSWERS = Set.of("A", "B", "C", "D");

    public void validate(AiGenTestDto dto, int expectedQuestionCount) {
        if (dto == null || dto.getTest() == null) {
            System.out.println(dto);
            throw new AiGenerationException("Dữ liệu AI trả về thiếu thông tin Test.");
        }

        if (dto.getTest().getTitle() == null || dto.getTest().getTitle().isBlank()) {
            throw new AiGenerationException("Title của bài Test do AI tạo không được để trống.");
        }

        if (dto.getContents() == null || dto.getContents().isEmpty()) {
            throw new AiGenerationException("Dữ liệu AI trả về không có TestContent nào.");
        }

        int totalQuestions = 0;
        Set<String> uniqueQuestions = new HashSet<>();

        for (AiGenTestContentDto contentDto : dto.getContents()) {
            if (contentDto.getContent() == null || contentDto.getQuestions() == null || contentDto.getQuestions().isEmpty()) {
                throw new AiGenerationException("Một TestContent bị null hoặc không chứa câu hỏi nào.");
            }

            for (AiGenQuestionDto qDto : contentDto.getQuestions()) {
                totalQuestions++;
                QuestionCreateRequest question = qDto.getQuestion();

                if (question == null || question.getQuestionContent() == null || question.getQuestionContent().isBlank()) {
                    throw new AiGenerationException("Nội dung câu hỏi bị rỗng.");
                }

                // 1. Check trùng lặp nội dung câu hỏi
                String normalizedQuestion = question.getQuestionContent().trim().toLowerCase();
                if (!uniqueQuestions.add(normalizedQuestion)) {
                    throw new AiGenerationException("AI tạo câu hỏi bị trùng lặp: " + question.getQuestionContent());
                }

                // 2. Check đáp án đúng phải là A, B, C hoặc D
                String answer = question.getCorrectAnswer();
                if (answer == null || !VALID_ANSWERS.contains(answer.trim().toUpperCase())) {
                    throw new AiGenerationException("Đáp án đúng không hợp lệ (chỉ nhận A, B, C, D): " + answer);
                }

                // 3. Check danh sách options (phải đủ 4 đáp án và có orderIndex 1, 2, 3, 4 để map ra UUID)
                List<QuestionOptionCreateRequest> options = qDto.getOptions();
                if (options == null || options.size() != 4) {
                    throw new AiGenerationException("Mỗi câu hỏi phải có đúng 4 đáp án.");
                }

                Set<Integer> orderIndexes = new HashSet<>();
                for (QuestionOptionCreateRequest opt : options) {
                    if (opt.getOptionContent() == null || opt.getOptionContent().isBlank()) {
                        throw new AiGenerationException("Nội dung một đáp án bị rỗng ở câu: " + question.getQuestionContent());
                    }
                    if (opt.getOrderIndex() == null || opt.getOrderIndex() < 1 || opt.getOrderIndex() > 4) {
                        throw new AiGenerationException("orderIndex của option phải nằm từ 1 đến 4.");
                    }
                    orderIndexes.add(opt.getOrderIndex());
                }

                // Đảm bảo đủ cả 4 index 1, 2, 3, 4 (không bị AI gán trùng orderIndex)
                if (orderIndexes.size() != 4) {
                    throw new AiGenerationException("Các đáp án có orderIndex bị trùng lặp (phải đủ 1, 2, 3, 4).");
                }
            }
        }

        // 4. Check tổng số câu hỏi phải khớp đúng với số lượng user yêu cầu
        if (totalQuestions != expectedQuestionCount) {
            throw new AiGenerationException(
                    String.format("Số câu hỏi AI tạo (%d) không khớp với số lượng yêu cầu (%d).", totalQuestions, expectedQuestionCount)
            );
        }
    }
}