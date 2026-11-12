package com.englishlearning.testcontent.service;

import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.test.entity.Test;
import com.englishlearning.test.repository.TestRepository;
import com.englishlearning.testcontent.dto.request.TestContentCreateRequest;
import com.englishlearning.testcontent.dto.request.TestContentUpdateRequest;
import com.englishlearning.testcontent.dto.response.TestContentResponse;
import com.englishlearning.testcontent.entity.TestContent;
import com.englishlearning.testcontent.mapper.TestContentMapper;
import com.englishlearning.testcontent.repository.TestContentRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class TestContentServiceImpl implements TestContentService{
    private TestContentRepository testContentRepository;
    private TestRepository testRepository;
    private TestContentMapper testContentMapper;


    public TestContentServiceImpl(TestContentRepository testContentRepository, TestRepository testRepository, TestContentMapper testContentMapper){
        this.testContentRepository = testContentRepository;
        this.testRepository = testRepository;
        this.testContentMapper = testContentMapper;
    }

    @Override
    public TestContentResponse addContentToTest(UUID testId, TestContentCreateRequest request){

        Test test = testRepository.findById(testId).orElseThrow(() -> new ResourceNotFoundException("Test with this id is not existed: " + testId));
        TestContent testContent = testContentMapper.toEntity(request);
        testContent.setTest(test);
        testContent = testContentRepository.save(testContent);
        return testContentMapper.toResponse(testContent);
    }

    @Override
    public TestContentResponse updateTestContent(UUID contentId, TestContentUpdateRequest request){
        TestContent testContent = testContentRepository.findById(contentId).orElseThrow(()-> new ResourceNotFoundException("This content with this id is not existed: "+ contentId));
        testContent = testContentRepository.save(testContentMapper.updateEntity(testContent, request));
        return testContentMapper.toResponse(testContent);
    }

    @Override
    public void deleteTestContent(UUID contentId){
        TestContent testContent = testContentRepository.findById(contentId).orElseThrow(()-> new ResourceNotFoundException("This content with this id is not existed: "+ contentId));
        testContentRepository.delete(testContent);
    }

    @Override
    public List<TestContentResponse> getContentsByTestId(UUID testId){
        Test test = testRepository.findById(testId).orElseThrow(() -> new ResourceNotFoundException("Test with this id is not existed: " + testId));
        return testContentRepository.findAllByTest(test)
                .stream()
                .map(testContentMapper::toResponse)
                .toList();
    }
}
