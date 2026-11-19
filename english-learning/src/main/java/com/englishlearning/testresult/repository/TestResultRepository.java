package com.englishlearning.testresult.repository;

import com.englishlearning.account.entity.Account;
import com.englishlearning.common.enums.TestResultStatus;
import com.englishlearning.testresult.entity.TestResult;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TestResultRepository extends JpaRepository<TestResult, UUID> {

    Optional<TestResult> findtById(UUID id);
    List<TestResult> findAllByAccountId(UUID accountId);
    Page<TestResult> findAllByTestUuid(UUID testId, Pageable pageable);
    List<TestResult> findByAccountIdAndTestId(UUID accountId, UUID testId);
    Integer CountByAccountIdAndTestId(UUID accountId, UUID testId);
    List<TestResult> findAllByStatus(TestResultStatus status);
    Optional<TestResult> findByIdAndAccountIdAndTestId(UUID resultId, UUID testId, UUID accountId);
    Page<TestResult> findAllByAccountId(UUID accountId, Pageable pageable);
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
    Page<TestResult> findByAccountIdAndTestIdAndCompletedAtBeforeAndStartedAtAfter(
            UUID accountId,
            UUID testId,
            LocalDateTime toDate,
            LocalDateTime fromDate,
            Pageable pageable
    );
    Page<TestResult> findAllByResultId(UUID resultId, Pageable pageable);


    UUID account(Account account);
}
