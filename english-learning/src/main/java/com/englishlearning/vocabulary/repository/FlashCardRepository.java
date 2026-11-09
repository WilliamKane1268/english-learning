package com.englishlearning.vocabulary.repository;

import com.englishlearning.vocabulary.entity.FlashCard;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface FlashCardRepository extends JpaRepository<FlashCard, UUID> {
}
