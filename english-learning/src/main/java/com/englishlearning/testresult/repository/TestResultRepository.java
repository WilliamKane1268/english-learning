package com.englishlearning.testresult.repository;

import com.englishlearning.common.enums.TestResultStatus;
import com.englishlearning.testresult.entity.TestResult;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TestResultRepository extends JpaRepository<TestResult, UUID> {

    Optional<TestResult> findtById(UUID id);
    List<TestResult> findAllByAccountId(UUID accountId);
    Page<TestResult> findAllByTestId(UUID testId, Pageable pageable);
    List<TestResult> findByAccountIdAndTestId(UUID accountId, UUID testId);
    Integer CountByAccountIdAndTestId(UUID accountId, UUID testId);
    List<TestResult> findAllByStatus(TestResultStatus status);


    /*
    1. Tìm kết quả thi theo ID. 2. Tìm danh sách kết quả theo Account ID.
    3. Tìm danh sách kết quả theo Test ID. 4. Tìm kết quả theo Account ID và Test ID.
    5. Đếm số lần làm bài của một Account đối với một Test. 6. Lấy danh sách kết quả theo trạng thái.
    7. Lấy danh sách UserAnswer theo TestResult ID.
    8. Kiểm tra một Question đã có câu trả lời trong một TestResult hay chưa.
     */
}
