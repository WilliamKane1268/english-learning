package com.englishlearning.question.service;

import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.question.dto.request.QuestionCreateRequest;
import com.englishlearning.question.dto.request.QuestionUpdateRequest;
import com.englishlearning.question.dto.response.QuestionResponseWithAnswer;
import com.englishlearning.question.dto.response.QuestionResponseWithoutAnswer;
import com.englishlearning.question.entity.Question;
import com.englishlearning.question.mapper.QuestionMapper;
import com.englishlearning.question.repository.QuestionRepository;
import com.englishlearning.testcontent.entity.TestContent;
import com.englishlearning.testcontent.repository.TestContentRepository;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class QuestionServiceImpl implements  QuestionService {
    private final QuestionRepository questionRepository;
    private final TestContentRepository testContentRepository;
    private final QuestionMapper questionMapper;

    public QuestionServiceImpl(QuestionRepository questionRepository, TestContentRepository testContentRepository, QuestionMapper questionMapper){
        this.questionRepository = questionRepository;
        this.testContentRepository = testContentRepository;
        this.questionMapper = questionMapper;
    }

    @Override
    public QuestionResponseWithAnswer createQuestion(UUID contentId, QuestionCreateRequest request){
        TestContent testContent = testContentRepository.findById(contentId).orElseThrow(()-> new ResourceNotFoundException("Test content with this id is not existed: " + contentId));
        Question question = questionMapper.toEntity(request);
        question.setTestContent(testContent);
        question = questionRepository.save(question);
        return questionMapper.toResponseWithAnswer(question);
    }

    @Override
    public QuestionResponseWithAnswer updateQuestion(UUID questionId, QuestionUpdateRequest request){
        Question question = questionRepository.findById(questionId).orElseThrow(()-> new ResourceNotFoundException("Question with this id is not existed"));
        question = questionRepository.save(questionMapper.updateEntity(question, request));
        return questionMapper.toResponseWithAnswer(question);
    }

    @Override
    public void deleteQuestion(UUID questionId){
        Question question = questionRepository.findById(questionId).orElseThrow(()-> new ResourceNotFoundException("Question with this id is not existed"));
        questionRepository.delete(question);
    }

    @Override
    public QuestionResponseWithAnswer getQuestionById(UUID questionId){
        Question question = questionRepository.findById(questionId).orElseThrow(()-> new ResourceNotFoundException("Question with this id is not existed"));
        return  questionMapper.toResponseWithAnswer(question);
    }

    @Override
    public List<QuestionResponseWithoutAnswer> getQuestionsByContentId(UUID contentId){
        TestContent testContent = testContentRepository.findById(contentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Test content does not exist: " + contentId
                ));

        return questionRepository.findAllByTestContent(testContent)
                .stream()
                .map(questionMapper::toResponseWithoutAnswer)
                .toList();

    }
    @Override
    public void reorderQuestions(UUID contentId, List<UUID> questionIds) {
        TestContent testContent = testContentRepository.findById(contentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Test content does not exist: " + contentId
                ));

        List<Question> questions = questionRepository.findAllByTestContent(testContent);

        if (questionIds == null
                || questionIds.size() != questions.size()
                || new HashSet<>(questionIds).size() != questionIds.size()) {
            throw new IllegalArgumentException("Invalid question ID list");
        }

        Map<UUID, Question> questionMap = questions.stream()
                .collect(Collectors.toMap(Question::getUuid, question -> question));

        for (int i = 0; i < questionIds.size(); i++) {
            Question question = questionMap.get(questionIds.get(i));

            if (question == null) {
                throw new IllegalArgumentException(
                        "Question does not belong to this content"
                );
            }

            question.setOrderIndex(i + 1);
        }

        questionRepository.saveAll(questions);
    }
}
