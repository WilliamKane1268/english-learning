package com.englishlearning.aigeneration.videos.service;

import com.englishlearning.aigeneration.common.service.AiTestGenerator;
import com.englishlearning.aigeneration.common.dto.AiGenQuestionDto;
import com.englishlearning.aigeneration.common.dto.AiGenTestContentDto;
import com.englishlearning.aigeneration.common.dto.AiGenTestDto;
import com.englishlearning.aigeneration.videos.dto.request.AiGenerateTestRequest;
import com.englishlearning.common.exception.AiGenerationException;
import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.question.dto.request.QuestionCreateRequest;
import com.englishlearning.question.entity.Question;
import com.englishlearning.question.repository.QuestionRepository;
import com.englishlearning.question.service.QuestionService;
import com.englishlearning.questionoption.dto.request.QuestionOptionCreateRequest;
import com.englishlearning.questionoption.service.QuestionOptionService;
import com.englishlearning.test.dto.response.TestResponse;
import com.englishlearning.test.repository.TestRepository;
import com.englishlearning.test.service.TestService;
import com.englishlearning.testcontent.service.TestContentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AiGenerationVideoServiceImpl implements AiGenerationVideoService{

    private final YoutubeTranscriptService youtubeTranscriptService;
    private final AiTestGenerator aiTestGenerator;
    private final TestRepository testRepository;
    private final TestService testService;
    private final TestContentService testContentService;
    private final QuestionOptionService questionOptionService;
    private final QuestionService questionService;
    private final QuestionRepository questionRepository;

    public AiGenerationVideoServiceImpl(YoutubeTranscriptService youtubeTranscriptService, AiTestGenerator aiTestGenerator, TestRepository testRepository, TestService testService, TestContentService testContentService, QuestionOptionService questionOptionService, QuestionService questionService, QuestionRepository questionRepository) {
        this.youtubeTranscriptService = youtubeTranscriptService;
        this.aiTestGenerator = aiTestGenerator;
        this.testRepository = testRepository;
        this.testService = testService;
        this.testContentService = testContentService;
        this.questionOptionService = questionOptionService;
        this.questionService = questionService;
        this.questionRepository = questionRepository;
    }

    @Override
    @Transactional
    public TestResponse generate(AiGenerateTestRequest request) {
        // 1. Lấy Video ID và Transcript từ YouTube (fallback sang transcript người dùng nhập nếu lỗi/rỗng)
        String id = youtubeTranscriptService.getYoutubeIdFromUrl(request.getYoutubeUrl());
        String transcript = null;
        RuntimeException fetchError = null;
        try {
            transcript = youtubeTranscriptService.getYoutubeTranscript(id);
        } catch (RuntimeException ex) {
            fetchError = ex;
        }
        if (transcript == null || transcript.isBlank()) {
            if (request.getTranscript() != null && !request.getTranscript().isBlank()) {
                transcript = request.getTranscript().trim();
            } else if (fetchError != null) {
                throw fetchError;
            } else {
                throw new AiGenerationException("Transcript is empty");
            }
        }

        // 2. Gọi AI sinh dữ liệu và validate
        AiGenTestDto genTestDto = aiTestGenerator.generate(transcript, request);

        // 3. Lưu Test
        TestResponse savedTest = testService.createTest(genTestDto.getTest());

        // 4. Lưu lần lượt TestContent -> Question -> QuestionOption
        for (AiGenTestContentDto genContent : genTestDto.getContents()) {
            genContent.getContent().setPassageContent(transcript);
            genContent.getContent().setMediaUrl(request.getYoutubeUrl());
            var savedContent = testContentService.addContentToTest(savedTest.getId(), genContent.getContent());
            for (AiGenQuestionDto genQuestion : genContent.getQuestions()) {
                QuestionCreateRequest questionReq = genQuestion.getQuestion();
                // Lấy chữ cái đáp án đúng từ AI (A, B, C hoặc D) và quy đổi sang orderIndex (1, 2, 3, 4)
                String answerLetter = questionReq.getCorrectAnswer().trim().toUpperCase();
                int targetOrderIndex = answerLetter.charAt(0) - 'A' + 1;
                // Tạm thời để null trước khi lưu Question vì chưa có UUID của QuestionOption
                questionReq.setCorrectAnswer(null);
                var savedQuestion = questionService.createQuestion(savedContent.getId(), questionReq);
                // Lưu 4 options và tìm đúng UUID của option có orderIndex khớp với đáp án đúng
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
                // Cập nhật lại UUID của option đúng vào Question
                // (Nếu questionService của bạn chưa có hàm updateCorrectAnswer thì có thể gọi questionRepository.findById(savedQuestion.getId()) để setCorrectAnswer(correctOptionId.toString()))
                Question questionEntity = questionRepository.findById(savedQuestion.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + savedQuestion.getId()));
                questionEntity.setCorrectAnswer(correctOptionId.toString());
                questionRepository.save(questionEntity);
            }
        }

        return savedTest;
    }
}
