package com.englishlearning.testresult.repository;

import com.englishlearning.common.enums.TestResultStatus;
import com.englishlearning.testresult.entity.TestResult;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TestResultRepository extends JpaRepository<TestResult, UUID> {

    List<TestResult> findAllByAccount_Uuid(UUID accountUuid);

    Page<TestResult> findAllByTest_Uuid(UUID testUuid, Pageable pageable);

    List<TestResult> findByAccount_UuidAndTest_Uuid(UUID accountUuid, UUID testUuid);

    Integer countByAccount_UuidAndTest_Uuid(UUID accountUuid, UUID testUuid);

    List<TestResult> findAllByStatus(TestResultStatus status);

    Optional<TestResult> findByIdAndAccount_UuidAndTest_Uuid(
            UUID resultId,
            UUID accountUuid,
            UUID testUuid
    );

    Page<TestResult> findAllByAccount_Uuid(UUID accountUuid, Pageable pageable);

    @Query("SELECT tr FROM TestResult tr " +
            "WHERE tr.account.uuid = :accountId " +
            "AND (:testId IS NULL OR tr.test.uuid = :testId) " +
            "AND (:fromDate IS NULL OR tr.startedAt >= :fromDate) " +
            "AND (:toDate IS NULL OR tr.completedAt <= :toDate)")
    Page<TestResult> findMyResults(
            @Param("accountId") UUID accountId,
            @Param("testId") UUID testId,
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate,
            Pageable pageable
    );
}