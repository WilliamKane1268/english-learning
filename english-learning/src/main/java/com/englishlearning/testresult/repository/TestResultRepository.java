package com.englishlearning.testresult.repository;

import com.englishlearning.testresult.entity.TestResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface TestResultRepository extends JpaRepository<TestResult, UUID> {
}
