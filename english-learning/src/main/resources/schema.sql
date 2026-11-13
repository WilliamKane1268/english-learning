
-- =====================================================
-- ENGLISH LEARNING APPLICATION - H2 DATABASE SCHEMA
-- =====================================================

-- =====================================================
-- 1. ACCOUNT
-- =====================================================

CREATE TABLE account (
                         id UUID PRIMARY KEY,
                         name VARCHAR(100) NOT NULL,
                         email VARCHAR(255) NOT NULL UNIQUE,
                         google_id VARCHAR(255) NOT NULL UNIQUE,
                         role VARCHAR(30) NOT NULL,
                         subscription_plan VARCHAR(30) NOT NULL,
                         created_at TIMESTAMP NOT NULL,
                         updated_at TIMESTAMP,
                         subscription_expires_at TIMESTAMP,
                         status VARCHAR(30) NOT NULL
);


-- =====================================================
-- 2. TEST
-- =====================================================

CREATE TABLE test (
                      id UUID PRIMARY KEY,
                      title VARCHAR(255) NOT NULL,
                      description CLOB,
                      skill_type VARCHAR(30) NOT NULL,
                      access_level VARCHAR(30) NOT NULL,
                      duration_minutes INT NOT NULL,
                      test_level VARCHAR(30) NOT NULL,
                      created_at TIMESTAMP NOT NULL,
                      updated_at TIMESTAMP
);


-- =====================================================
-- 3. TEST CONTENT
-- =====================================================

CREATE TABLE test_content (
                              id UUID PRIMARY KEY,
                              title VARCHAR(255) NOT NULL,
                              order_index INT NOT NULL,
                              question_type VARCHAR(30) NOT NULL,
                              media_url VARCHAR(1000),
                              passage_content CLOB,
                              test_id UUID NOT NULL,

                              CONSTRAINT fk_test_content_test
                                  FOREIGN KEY (test_id)
                                      REFERENCES test(id)
                                      ON DELETE CASCADE
);


-- =====================================================
-- 4. QUESTION
-- =====================================================

CREATE TABLE question (
                          id UUID PRIMARY KEY,
                          question_content CLOB NOT NULL,
                          correct_answer VARCHAR(255) NOT NULL,
                          order_index INT NOT NULL,
                          test_content_id UUID NOT NULL,

                          CONSTRAINT fk_question_test_content
                              FOREIGN KEY (test_content_id)
                                  REFERENCES test_content(id)
                                  ON DELETE CASCADE
);


-- =====================================================
-- 5. QUESTION OPTION
-- =====================================================

CREATE TABLE question_option (
                                 id UUID PRIMARY KEY,
                                 option_content CLOB NOT NULL,
                                 order_index INT NOT NULL,
                                 question_id UUID NOT NULL,

                                 CONSTRAINT fk_question_option_question
                                     FOREIGN KEY (question_id)
                                         REFERENCES question(id)
                                         ON DELETE CASCADE
);


-- =====================================================
-- 6. TEST RESULT
-- =====================================================

CREATE TABLE test_result (
                             id UUID PRIMARY KEY,
                             account_id UUID NOT NULL,
                             test_id UUID NOT NULL,
                             score DECIMAL(5, 2),
                             correct_answers INT NOT NULL DEFAULT 0,
                             total_questions INT NOT NULL,
                             status VARCHAR(30) NOT NULL,
                             started_at TIMESTAMP NOT NULL,
                             completed_at TIMESTAMP,

                             CONSTRAINT fk_test_result_account
                                 FOREIGN KEY (account_id)
                                     REFERENCES account(id),

                             CONSTRAINT fk_test_result_test
                                 FOREIGN KEY (test_id)
                                     REFERENCES test(id)
);


-- =====================================================
-- 7. USER ANSWER
-- =====================================================

CREATE TABLE user_answer (
                             id UUID PRIMARY KEY,
                             test_result_id UUID NOT NULL,
                             question_id UUID NOT NULL,
                             user_answer VARCHAR(255),
                             is_correct BOOLEAN NOT NULL,

                             CONSTRAINT fk_user_answer_test_result
                                 FOREIGN KEY (test_result_id)
                                     REFERENCES test_result(id)
                                     ON DELETE CASCADE,

                             CONSTRAINT fk_user_answer_question
                                 FOREIGN KEY (question_id)
                                     REFERENCES question(id),

                             CONSTRAINT uq_user_answer_result_question
                                 UNIQUE (test_result_id, question_id)
);


-- =====================================================
-- 8. FOLDER VOCABULARY
-- =====================================================

CREATE TABLE folder_vocabulary (
                                   id UUID PRIMARY KEY,
                                   account_id UUID NOT NULL,
                                   folder_name VARCHAR(255) NOT NULL,
                                   created_at TIMESTAMP NOT NULL,

                                   CONSTRAINT fk_folder_vocabulary_account
                                       FOREIGN KEY (account_id)
                                           REFERENCES account(id)
                                           ON DELETE CASCADE
);


-- =====================================================
-- 9. FLASH CARD
-- =====================================================

CREATE TABLE flash_card (
                            id UUID PRIMARY KEY,
                            word VARCHAR(255) NOT NULL,
                            meaning CLOB NOT NULL,
                            example CLOB,
                            audio_url VARCHAR(1000),
                            image_url VARCHAR(1000),
                            review_count INT NOT NULL DEFAULT 0,
                            interval_days INT NOT NULL DEFAULT 0,
                            next_review_at TIMESTAMP,
                            last_review_at TIMESTAMP,
                            folder_vocabulary_id UUID NOT NULL,

                            CONSTRAINT fk_flash_card_folder
                                FOREIGN KEY (folder_vocabulary_id)
                                    REFERENCES folder_vocabulary(id)
                                    ON DELETE CASCADE
);


-- =====================================================
-- INDEXES
-- =====================================================

CREATE INDEX idx_test_content_test_id
    ON test_content(test_id);

CREATE INDEX idx_question_test_content_id
    ON question(test_content_id);

CREATE INDEX idx_question_option_question_id
    ON question_option(question_id);

CREATE INDEX idx_test_result_account_id
    ON test_result(account_id);

CREATE INDEX idx_test_result_test_id
    ON test_result(test_id);

CREATE INDEX idx_user_answer_test_result_id
    ON user_answer(test_result_id);

CREATE INDEX idx_folder_vocabulary_account_id
    ON folder_vocabulary(account_id);

CREATE INDEX idx_flash_card_folder_id
    ON flash_card(folder_vocabulary_id);
