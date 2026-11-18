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
    boolean existsByTestResultIdAndQuestionId(UUID testResultId, UUID questionId);
    Optional<UserAnswer> findByTestResultIdAndQuestionId(UUID testResultId, UUID questionId);

}
