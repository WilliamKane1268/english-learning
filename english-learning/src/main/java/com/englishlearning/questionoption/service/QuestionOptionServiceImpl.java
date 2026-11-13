package com.englishlearning.questionoption.service;

import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.question.entity.Question;
import com.englishlearning.question.repository.QuestionRepository;
import com.englishlearning.questionoption.dto.request.QuestionOptionCreateRequest;
import com.englishlearning.questionoption.dto.request.QuestionOptionUpdateRequest;
import com.englishlearning.questionoption.dto.response.QuestionOptionResponse;
import com.englishlearning.questionoption.entity.QuestionOption;
import com.englishlearning.questionoption.mapper.QuestionOptionMapper;
import com.englishlearning.questionoption.repository.QuestionOptionRepository;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class QuestionOptionServiceImpl implements QuestionOptionService{

    private final QuestionOptionRepository questionOptionRepository;
    private final QuestionRepository questionRepository;
    private final QuestionOptionMapper questionOptionMapper;

    public QuestionOptionServiceImpl(QuestionOptionRepository questionOptionRepository, QuestionRepository questionRepository,QuestionOptionMapper questionOptionMapper){
        this.questionOptionRepository = questionOptionRepository;
        this.questionRepository = questionRepository;
        this.questionOptionMapper = questionOptionMapper;
    }

    @Override
    public QuestionOptionResponse addOption(UUID questionId, QuestionOptionCreateRequest request){
        Question question = questionRepository.findById(questionId).orElseThrow(()-> new ResourceNotFoundException("Question with this id is not existed: "+ questionId));
        QuestionOption questionOption = questionOptionMapper.toEntity(request);
        questionOption.setQuestion(question);
        questionOption = questionOptionRepository.save(questionOption);
        return questionOptionMapper.toResponse(questionOption);
    }

    @Override
    public QuestionOptionResponse updateOption(UUID optionId, QuestionOptionUpdateRequest request){
        QuestionOption questionOption = questionOptionRepository.findById(optionId).orElseThrow(()->new ResourceNotFoundException("Question Option with this id is not existed: "+ optionId));
        questionOption = questionOptionRepository.save(questionOptionMapper.updateEntity(questionOption, request));
        return questionOptionMapper.toResponse(questionOption);
    }

    @Override
    public void deleteOption(UUID optionId){
        QuestionOption questionOption = questionOptionRepository.findById(optionId).orElseThrow(()->new ResourceNotFoundException("Question Option with this id is not existed: "+ optionId));
        questionOptionRepository.delete(questionOption);
    }

    @Override
    public List<QuestionOptionResponse> getOptionByQuestionId(UUID questionId) {
        Question question = questionRepository.findById(questionId).orElseThrow(() -> new ResourceNotFoundException("Question with this id is not existed: " + questionId));
        return questionOptionRepository.findAllByQuestionUuid(questionId)
                .stream()
                .map(questionOptionMapper::toResponse)
                .toList();
    }

    @Override
    public void reorderOptions(UUID questionId, List<UUID> optionIds){
        Question question = questionRepository.findById(questionId).orElseThrow(()-> new ResourceNotFoundException("Question with this id is not existed: "+ questionId));
        List<QuestionOption> options =
                questionOptionRepository.findAllByQuestionUuid(questionId);

        if (optionIds == null
                || optionIds.size() != options.size()
                || new HashSet<>(optionIds).size() != optionIds.size()) {
            throw new IllegalArgumentException("Invalid option ID list");
        }

        Map<UUID, QuestionOption> optionMap = options.stream()
                .collect(Collectors.toMap(QuestionOption::getUuid, option -> option));

        for (int i = 0; i < optionIds.size(); i++) {
            QuestionOption option = optionMap.get(optionIds.get(i));

            if (option == null) {
                throw new IllegalArgumentException(
                        "Option does not belong to this question"
                );
            }

            option.setOrderIndex(i + 1);
        }

        questionOptionRepository.saveAll(options);
    }
}
