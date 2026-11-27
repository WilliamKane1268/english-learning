package com.englishlearning.aigeneration.videos.prompt;

import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;
import org.springframework.stereotype.Service;

@Service
public class AiPromptBuilderImpl implements  AiPromptBuilder{

    public String createTestPrompt(AiGenerateTestRequest request, String transcript) {
        return """
            Hãy dựa vào đoạn văn và tạo %d câu hỏi trắc nghiệm.

            Yêu cầu:
            1. Tất cả câu hỏi phải được tạo dựa trên nội dung đoạn văn.
            2. Tạo đúng %d câu hỏi trong toàn bộ bài test.
            3. Mỗi câu hỏi có 4 đáp án A, B, C, D và chỉ có duy nhất một đáp án đúng.
            4. correctAnswer chỉ nhận giá trị A, B, C hoặc D.
            5. questionType luôn là MULTIPLE_CHOICE.
            6. Có thể tạo nhiều test_content (contents), mỗi content chứa nhiều câu hỏi (questions).
            7. Tổng số questions trong tất cả contents phải đúng bằng %d.
            8. orderIndex của contents và questions bắt đầu từ 1 và tăng dần.
            9. Không tạo câu hỏi trùng lặp.
            10. Không thêm bất kỳ field nào ngoài cấu trúc JSON được cung cấp.
            11. Không thêm nội dung gì ngoài JSON.
            12. Trả về đúng cấu trúc JSON sau:

            {
              "title": %s,
              "description": %s,
              "skillType": "LISTENING",
              "accessLevel": "VIP",
              "durationMinutes": 30,
              "testLevel": %s,
              "contents": [
                {
                  "title": "string",
                  "orderIndex": 1,
                  "questionType": "MULTIPLE_CHOICE",
                  "mediaUrl": null,
                  "passageContent": "string",
                  "questions": [
                    {
                      "questionContent": "string",
                      "correctAnswer": "A",
                      "orderIndex": 1,
                      "options": [
                        {
                          "optionContent": "Option A",
                          "orderIndex": 1
                        },
                        {
                          "optionContent": "Option B",
                          "orderIndex": 2
                        },
                        {
                          "optionContent": "Option C",
                          "orderIndex": 3
                        },
                        {
                          "optionContent": "Option D",
                          "orderIndex": 4
                        }
                      ]
                    }
                  ]
                }
              ]
            }

            Đoạn văn: %s

            """.formatted(
                request.getQuestionCount(),
                request.getQuestionCount(),
                request.getQuestionCount(),
                request.getTitle(),
                request.getDescription(),
                request.getTestLevel(),
                transcript
        );
    }
}
