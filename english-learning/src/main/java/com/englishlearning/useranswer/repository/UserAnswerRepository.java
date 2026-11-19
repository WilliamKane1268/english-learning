package com.englishlearning.useranswer.repository;

import com.englishlearning.useranswer.entity.UserAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserAnswerRepository extends JpaRepository<UserAnswer, UUID> {
    /*
    7. Lấy danh sách UserAnswer theo TestResult ID.
    8. Kiểm tra một Question đã có câu trả lời trong một TestResult hay chưa.
     */

    List<UserAnswer> findAllByTestResultId(UUID testResultId);

    boolean existsByTestResultIdAndQuestion_Uuid(UUID testResultId, UUID questionUuid);
    Optional<UserAnswer> findByTestResult_IdAndQuestion_Uuid(UUID testResultId, UUID questionId);

}
