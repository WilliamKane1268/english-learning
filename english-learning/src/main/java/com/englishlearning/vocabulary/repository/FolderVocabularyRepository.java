package com.englishlearning.vocabulary.repository;

import com.englishlearning.vocabulary.entity.FolderVocabulary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface FolderVocabularyRepository extends JpaRepository<FolderVocabulary, UUID> {
}
