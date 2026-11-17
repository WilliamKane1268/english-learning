package com.englishlearning.test.repository;

import com.englishlearning.common.enums.AccessLevel;
import com.englishlearning.common.enums.SkillType;
import com.englishlearning.common.enums.TestLevel;
import com.englishlearning.test.dto.response.TestSummaryResponse;
import com.englishlearning.test.entity.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface TestRepository extends JpaRepository<Test, UUID> {
    Page<Test> findByTitleContainingIgnoreCase(String keyword, Pageable pageable);
    AccessLevel findAccessLevelById(UUID id);
    // Ở dưới trời biết
    @Query("""
        SELECT t FROM Test t
        WHERE (:skillType IS NULL OR t.skillType = :skillType)
        AND (:accessLevel IS NULL OR t.accessLevel = :accessLevel)
        AND (:testLevel IS NULL OR t.testLevel = :testLevel)
    """)
    Page<Test> filterTests(
            @Param("skillType") SkillType skillType,
            @Param("accessLevel") AccessLevel accessLevel,
            @Param("testLevel") TestLevel testLevel,
            Pageable pageable
    );
}
