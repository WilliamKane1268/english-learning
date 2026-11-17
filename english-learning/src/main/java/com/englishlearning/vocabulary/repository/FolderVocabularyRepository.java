package com.englishlearning.vocabulary.repository;

import com.englishlearning.vocabulary.entity.FolderVocabulary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FolderVocabularyRepository extends JpaRepository<FolderVocabulary, UUID> {
    Optional<FolderVocabulary> findByIdAndAccountId(UUID id, UUID accountId);
    List<FolderVocabulary> findAllByAccountIdOrderByCreatedAtDesc(UUID accountId);
    boolean existsByAccountIdAndFolderNameIgnoreCase(UUID accountId, String folderName);

}
