package com.englishlearning.testcontent.repository;

import com.englishlearning.testcontent.entity.TestContent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface TestContentRepository extends JpaRepository<TestContent, UUID> {
}
