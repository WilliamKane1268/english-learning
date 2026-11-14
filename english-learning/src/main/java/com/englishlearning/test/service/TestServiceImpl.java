package com.englishlearning.test.service;

import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.test.dto.request.TestCreateRequest;
import com.englishlearning.test.dto.request.TestFilterRequest;
import com.englishlearning.test.dto.request.TestUpdateRequest;
import com.englishlearning.test.dto.response.TestResponse;
import com.englishlearning.test.dto.response.TestSummaryResponse;
import com.englishlearning.test.entity.Test;
import com.englishlearning.test.mapper.TestMapper;
import com.englishlearning.test.repository.TestRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class TestServiceImpl implements TestService{
    private TestRepository testRepository;
    private TestMapper testMapper;

    public TestServiceImpl(TestRepository testRepository, TestMapper testMapper){
        this.testRepository = testRepository;
        this.testMapper = testMapper;
    }

    @Override
    public TestResponse createTest(TestCreateRequest request){
        Test test = testMapper.toEntity(request);
        test = testRepository.save(test);
        return testMapper.toResponse(test);
    }

    @Override
    public TestResponse updateTest(UUID uuid, TestUpdateRequest request){
        Test test = testRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Test with this id is not existed: " + uuid));
        test = testRepository.save(testMapper.updateEntity(test, request));
        return testMapper.toResponse(test);
    }

    @Override
    public void deleteTest(UUID uuid){
        Test test = testRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Test with this id is not existed: " + uuid));
        testRepository.deleteById(uuid);
    }

    @Override
    public TestResponse getTestById(UUID uuid){
        Test test = testRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Test with this id is not existed: " + uuid));
        return testMapper.toResponse(test);
    }

    @Override
    public Page<TestSummaryResponse> getAllTests(Pageable pageable){
        return testRepository.findAll(pageable).map(testMapper::toSummaryResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TestSummaryResponse> searchTests(String keyword, Pageable pageable) {
        Page<Test> tests;

        if (keyword == null || keyword.isBlank()) {
            tests = testRepository.findAll(pageable);
        } else {
            tests = testRepository.findByTitleContainingIgnoreCase(keyword, pageable);
        }

        return tests.map(testMapper::toSummaryResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TestSummaryResponse> filterTests(
            TestFilterRequest request, Pageable pageable) {

        return testRepository.filterTests(
                request.getSkillType(),
                request.getAccessLevel(),
                request.getTestLevel(),
                pageable
        ).map(testMapper::toSummaryResponse);
    }
}
