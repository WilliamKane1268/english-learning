package com.englishlearning.aigeneration.documents.service;

import com.englishlearning.aigeneration.common.dto.AiGenQuestionDto;
import com.englishlearning.aigeneration.common.dto.AiGenTestContentDto;
import com.englishlearning.aigeneration.common.dto.AiGenTestDto;
import com.englishlearning.aigeneration.common.service.AiTestGenerator;
import com.englishlearning.aigeneration.documents.dto.request.AiGenerateDocumentTestRequest;
import com.englishlearning.common.exception.AiGenerationException;
import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.question.dto.request.QuestionCreateRequest;
import com.englishlearning.question.entity.Question;
import com.englishlearning.question.repository.QuestionRepository;
import com.englishlearning.question.service.QuestionService;
import com.englishlearning.questionoption.dto.request.QuestionOptionCreateRequest;
import com.englishlearning.questionoption.service.QuestionOptionService;
import com.englishlearning.test.dto.response.TestResponse;
import com.englishlearning.test.service.TestService;
import com.englishlearning.testcontent.service.TestContentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@Service
public class AiDocumentGenerationServiceImpl implements AiDocumentGenerationService {

    private final PdfExtractionService pdfExtractionService;
    private final AiTestGenerator aiTestGenerator;
    private final TestService testService;
    private final TestContentService testContentService;
    private final QuestionOptionService questionOptionService;
    private final QuestionService questionService;
    private final QuestionRepository questionRepository;

    public AiDocumentGenerationServiceImpl(
            PdfExtractionService pdfExtractionService,
            AiTestGenerator aiTestGenerator,
            TestService testService,
            TestContentService testContentService,
            QuestionOptionService questionOptionService,
            QuestionService questionService,
            QuestionRepository questionRepository
    ) {
        this.pdfExtractionService = pdfExtractionService;
        this.aiTestGenerator = aiTestGenerator;
        this.testService = testService;
        this.testContentService = testContentService;
        this.questionOptionService = questionOptionService;
        this.questionService = questionService;
        this.questionRepository = questionRepository;
    }

    @Override
    @Transactional
    public TestResponse generate(MultipartFile file, AiGenerateDocumentTestRequest request) {
        // 1. Kiểm tra file PDF và trích xuất lớp text có sẵn (nếu có)
        PdfExtractionService.PdfProcessResult pdfResult = pdfExtractionService.validateAndInspect(file);
        boolean needAiExtractPassage = !pdfResult.hasEmbeddedText();

        // 2. Gọi AI sinh dữ liệu từ file PDF và validate
        AiGenTestDto genTestDto = aiTestGenerator.generate(
                pdfResult.fileBytes(),
                "application/pdf",
                request,
                needAiExtractPassage
        );

        // Xác định passageContent: ưu tiên text từ PDFBox, nếu PDF scan thì lấy text AI trích xuất
        String finalPassage = needAiExtractPassage
                ? genTestDto.getContents().get(0).getContent().getPassageContent()
                : pdfResult.extractedText();

        if (finalPassage == null || finalPassage.isBlank()) {
            throw new AiGenerationException("Không trích xuất được nội dung văn bản từ file PDF.");
        }

        // 3. Lưu Test
        TestResponse savedTest = testService.createTest(genTestDto.getTest());

        // 4. Lưu lần lượt TestContent -> Question -> QuestionOption (y hệt bên Video)
        for (AiGenTestContentDto genContent : genTestDto.getContents()) {
            genContent.getContent().setPassageContent(finalPassage);
            genContent.getContent().setMediaUrl(null);
            var savedContent = testContentService.addContentToTest(savedTest.getId(), genContent.getContent());

            for (AiGenQuestionDto genQuestion : genContent.getQuestions()) {
                QuestionCreateRequest questionReq = genQuestion.getQuestion();
                String answerLetter = questionReq.getCorrectAnswer().trim().toUpperCase();
                int targetOrderIndex = answerLetter.charAt(0) - 'A' + 1;

                questionReq.setCorrectAnswer(null);
                var savedQuestion = questionService.createQuestion(savedContent.getId(), questionReq);

                UUID correctOptionId = null;
                for (QuestionOptionCreateRequest optionCreateRequest : genQuestion.getOptions()) {
                    var savedOption = questionOptionService.addOption(savedQuestion.getId(), optionCreateRequest);
                    if (optionCreateRequest.getOrderIndex() != null
                            && optionCreateRequest.getOrderIndex() == targetOrderIndex) {
                        correctOptionId = savedOption.getId();
                    }
                }

                if (correctOptionId == null) {
                    throw new IllegalStateException(
                            "Không tìm thấy option tương ứng với đáp án " + answerLetter + " ở câu hỏi: " + questionReq.getQuestionContent()
                    );
                }

                Question questionEntity = questionRepository.findById(savedQuestion.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + savedQuestion.getId()));
                questionEntity.setCorrectAnswer(correctOptionId.toString());
                questionRepository.save(questionEntity);
            }
        }

        return savedTest;
    }
}