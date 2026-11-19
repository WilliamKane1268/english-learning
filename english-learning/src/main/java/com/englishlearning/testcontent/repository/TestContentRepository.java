package com.englishlearning.testcontent.repository;

import com.englishlearning.test.entity.Test;
import com.englishlearning.testcontent.entity.TestContent;
import com.englishlearning.testresult.entity.TestResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TestContentRepository extends JpaRepository<TestContent, UUID> {
    List<TestContent> findAllByTest(Test test);
    List<TestContent> findAllByTestOrderByOrderIndexAsc(Test test);
    List<TestContent> findAllByTestResultId(UUID resultId);

}
