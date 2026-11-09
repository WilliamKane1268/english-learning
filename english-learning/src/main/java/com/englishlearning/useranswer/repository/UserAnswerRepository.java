package com.englishlearning.useranswer.repository;

import com.englishlearning.useranswer.entity.UserAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface UserAnswerRepository extends JpaRepository<UserAnswer, UUID> {
}
