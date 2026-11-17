package com.englishlearning.vocabulary.repository;

import com.englishlearning.vocabulary.entity.FlashCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface FlashCardRepository extends JpaRepository<FlashCard, UUID> {

    // Tìm tất cả FlashCard thuộc một thư mục
    List<FlashCard> findAllByFolderVocabularyId(UUID folderVocabularyId);

    // Tìm các FlashCard đến hạn ôn tập trong một thư mục (bao gồm thẻ mới tạo có nextReviewAt IS NULL)
    @Query("""
        SELECT f FROM FlashCard f
        WHERE f.folderVocabulary.id = :folderId
          AND (f.nextReviewAt IS NULL OR f.nextReviewAt <= :now)
        ORDER BY f.nextReviewAt ASC NULLS FIRST
    """)
    List<FlashCard> findDueFlashCardsByFolderId(
            @Param("folderId") UUID folderId,
            @Param("now") LocalDateTime now
    );

    // Tìm tất cả FlashCard đến hạn ôn tập trên toàn bộ thư mục của một Account
    @Query("""
        SELECT f FROM FlashCard f
        WHERE f.folderVocabulary.account.id = :accountId
          AND (f.nextReviewAt IS NULL OR f.nextReviewAt <= :now)
        ORDER BY f.nextReviewAt ASC NULLS FIRST
    """)
    List<FlashCard> findDueFlashCardsByAccountId(
            @Param("accountId") UUID accountId,
            @Param("now") LocalDateTime now
    );

    // Đếm tổng số FlashCard trong một thư mục
    long countByFolderVocabularyId(UUID folderVocabularyId);

    // Đếm số FlashCard đến hạn ôn tập trong một thư mục (dùng hiển thị badge số thẻ cần ôn)
    @Query("""
        SELECT COUNT(f) FROM FlashCard f
        WHERE f.folderVocabulary.id = :folderId
          AND (f.nextReviewAt IS NULL OR f.nextReviewAt <= :now)
    """)
    long countDueFlashCardsByFolderId(
            @Param("folderId") UUID folderId,
            @Param("now") LocalDateTime now
    );
}