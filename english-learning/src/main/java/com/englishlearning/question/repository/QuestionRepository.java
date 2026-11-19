package com.englishlearning.question.repository;

import com.englishlearning.question.entity.Question;
import com.englishlearning.testcontent.entity.TestContent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface QuestionRepository extends JpaRepository<Question, UUID> {
    List<Question> findAllByTestContent(TestContent testContent);
    long countByTestContentUuidIn(List<UUID> contentIds);
    List<Question> findAllByTestContentIn(
            List<TestContent> testContents
    );
    List<Question> findAllByTestContentInOrderByOrderIndexAsc(List<TestContent> testContents);
}
