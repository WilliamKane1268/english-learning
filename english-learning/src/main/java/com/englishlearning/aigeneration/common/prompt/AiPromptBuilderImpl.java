package com.englishlearning.aigeneration.common.prompt;

import com.englishlearning.aigeneration.common.config.AiConfig;
import com.englishlearning.aigeneration.documents.dto.request.AiGenerateDocumentTestRequest;
import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;
import org.springframework.stereotype.Service;

@Service
public class AiPromptBuilderImpl implements AiPromptBuilder {
    private final AiConfig aiConfig;

    public AiPromptBuilderImpl(AiConfig aiConfig) {
        this.aiConfig = aiConfig;
    }

    @Override
    public String createTestPrompt(AiGenerateTestRequest request, String transcript) {
        String safeTranscript = transcript.length() > aiConfig.getMaxTranscriptLength()
                ? transcript.substring(0, aiConfig.getMaxTranscriptLength())
                : transcript;

        return """
                Hãy dựa vào đoạn văn (transcript) dưới đây và tạo một bài kiểm tra trắc nghiệm IELTS.

                Yêu cầu bắt buộc:
                1. Tất cả câu hỏi phải được tạo dựa trên nội dung đoạn văn.
                2. Chỉ tạo DUY NHẤT 1 phần tử trong mảng "contents", chứa đúng %d câu hỏi (questions).
                3. Mỗi câu hỏi có ĐÚNG 4 đáp án (options) với orderIndex từ 1 đến 4 (tương ứng A, B, C, D) và chỉ có duy nhất 1 đáp án đúng.
                4. "correctAnswer" CHỈ được nhận 1 trong 4 giá trị: "A", "B", "C" hoặc "D".
                5. "questionType" luôn là "MULTIPLE_CHOICE".
                6. "orderIndex" của contents và questions bắt đầu từ 1 và tăng dần liên tục.
                7. Trường "passageContent" và "mediaUrl" BẮT BUỘC để giá trị là null (backend sẽ tự điền sau, không chép lại đoạn văn vào JSON).
                8. Không tạo câu hỏi trùng lặp nội dung.
                9. Chỉ trả về JSON thuần túy theo đúng cấu trúc dưới đây, không kèm markdown hay giải thích:

                {
                  "test": {
                    "title": "%s",
                    "description": "%s",
                    "skillType": "LISTENING",
                    "accessLevel": "VIP",
                    "durationMinutes": 30,
                    "testLevel": "%s"
                  },
                  "contents": [
                    {
                      "content": {
                        "title": "Video Comprehension",
                        "orderIndex": 1,
                        "questionType": "MULTIPLE_CHOICE",
                        "mediaUrl": null,
                        "passageContent": null
                      },
                      "questions": [
                        {
                          "question": {
                            "questionContent": "Nội dung câu hỏi?",
                            "correctAnswer": "A",
                            "orderIndex": 1
                          },
                          "options": [
                            {
                              "optionContent": "Đáp án A",
                              "orderIndex": 1
                            },
                            {
                              "optionContent": "Đáp án B",
                              "orderIndex": 2
                            },
                            {
                              "optionContent": "Đáp án C",
                              "orderIndex": 3
                            },
                            {
                              "optionContent": "Đáp án D",
                              "orderIndex": 4
                            }
                          ]
                        }
                      ]
                    }
                  ]
                }

                Đoạn văn (Transcript):
                %s
                """.formatted(
                request.getQuestionCount(),
                escapeJson(request.getTitle()),
                escapeJson(request.getDescription()),
                request.getTestLevel().name(),
                safeTranscript
        );
    }

    @Override
    public String createDocumentTestPrompt(AiGenerateDocumentTestRequest request, boolean needAiExtractPassage) {
        String passageInstruction = needAiExtractPassage
                ? "7. Hãy trích xuất lại toàn bộ nội dung văn bản chính trong file PDF vào trường \"passageContent\" (trường \"mediaUrl\" để null)."
                : "7. Trường \"passageContent\" và \"mediaUrl\" BẮT BUỘC để giá trị là null (backend sẽ tự điền sau, không chép lại nội dung PDF vào JSON).";

        return """
                Hãy đọc tài liệu PDF đính kèm và tạo một bài kiểm tra đọc hiểu trắc nghiệm IELTS (READING).

                Yêu cầu bắt buộc:
                1. Tất cả câu hỏi phải được tạo dựa trên nội dung trong tài liệu PDF.
                2. Chỉ tạo DUY NHẤT 1 phần tử trong mảng "contents", chứa đúng %d câu hỏi (questions).
                3. Mỗi câu hỏi có ĐÚNG 4 đáp án (options) với orderIndex từ 1 đến 4 (tương ứng A, B, C, D) và chỉ có duy nhất 1 đáp án đúng.
                4. "correctAnswer" CHỈ được nhận 1 trong 4 giá trị: "A", "B", "C" hoặc "D".
                5. "skillType" luôn là "READING", "questionType" luôn là "MULTIPLE_CHOICE".
                6. "orderIndex" của contents và questions bắt đầu từ 1 và tăng dần liên tục.
                %s
                8. Không tạo câu hỏi trùng lặp nội dung.
                9. Chỉ trả về JSON thuần túy theo đúng cấu trúc dưới đây, không kèm markdown hay giải thích:

                {
                  "test": {
                    "title": "%s",
                    "description": "%s",
                    "skillType": "READING",
                    "accessLevel": "VIP",
                    "durationMinutes": 45,
                    "testLevel": "%s"
                  },
                  "contents": [
                    {
                      "content": {
                        "title": "Reading Passage",
                        "orderIndex": 1,
                        "questionType": "MULTIPLE_CHOICE",
                        "mediaUrl": null,
                        "passageContent": null
                      },
                      "questions": [
                        {
                          "question": {
                            "questionContent": "Nội dung câu hỏi?",
                            "correctAnswer": "A",
                            "orderIndex": 1
                          },
                          "options": [
                            {
                              "optionContent": "Đáp án A",
                              "orderIndex": 1
                            },
                            {
                              "optionContent": "Đáp án B",
                              "orderIndex": 2
                            },
                            {
                              "optionContent": "Đáp án C",
                              "orderIndex": 3
                            },
                            {
                              "optionContent": "Đáp án D",
                              "orderIndex": 4
                            }
                          ]
                        }
                      ]
                    }
                  ]
                }
                """.formatted(
                request.getQuestionCount(),
                passageInstruction,
                escapeJson(request.getTitle()),
                escapeJson(request.getDescription()),
                request.getTestLevel().name()
        );
    }

    private String escapeJson(String input) {
        return input == null ? "" : input.replace("\"", "\\\"");
    }
}