package com.englishlearning.vocabulary.repository;

import com.englishlearning.vocabulary.entity.FolderVocabulary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FolderVocabularyRepository extends JpaRepository<FolderVocabulary, UUID> {
    Optional<FolderVocabulary> findByIdAndAccount_Uuid(UUID id, UUID accountId);

    List<FolderVocabulary> findAllByAccount_UuidOrderByCreatedAtDesc(UUID accountUuid);

    boolean existsByAccount_UuidAndFolderNameIgnoreCase(UUID accountUuid, String folderName);

}
