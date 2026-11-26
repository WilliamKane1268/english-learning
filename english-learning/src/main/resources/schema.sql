-- =====================================================
-- ENGLISH LEARNING APPLICATION - H2 DATABASE SCHEMA
-- Compatible with the supplied JPA entities and enum values
-- =====================================================

-- Drop tables in dependency order when rebuilding the database.
-- Uncomment only when you intentionally want to delete all existing data.
-- DROP TABLE IF EXISTS flash_card;
-- DROP TABLE IF EXISTS folder_vocabulary;
-- DROP TABLE IF EXISTS user_answer;
-- DROP TABLE IF EXISTS question_option;
-- DROP TABLE IF EXISTS test_result;
-- DROP TABLE IF EXISTS question;
-- DROP TABLE IF EXISTS test_content;
-- DROP TABLE IF EXISTS test;
-- DROP TABLE IF EXISTS account;

-- 1. ACCOUNT
CREATE TABLE account (
                         id UUID PRIMARY KEY,
                         name VARCHAR(100) NOT NULL,
                         email VARCHAR(255) NOT NULL UNIQUE,
                         google_id VARCHAR(255) UNIQUE,
                         role VARCHAR(30) NOT NULL DEFAULT 'USER',
                         subscription_plan VARCHAR(30) NOT NULL DEFAULT 'FREE',
                         created_at TIMESTAMP NOT NULL,
                         updated_at TIMESTAMP,
                         subscription_expires_at TIMESTAMP,
                         status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
                         CONSTRAINT chk_account_role
                             CHECK (role IN ('USER', 'ADMIN')),
                         CONSTRAINT chk_account_subscription_plan
                             CHECK (subscription_plan IN ('FREE', 'VIP')),
                         CONSTRAINT chk_account_status
                             CHECK (status IN ('ACTIVE', 'BANNED'))
);

-- 2. TEST
CREATE TABLE test (
                      id UUID PRIMARY KEY,
                      title VARCHAR(255) NOT NULL,
                      description CLOB,
                      skill_type VARCHAR(30) NOT NULL,
                      access_level VARCHAR(30) NOT NULL,
                      duration_minutes INT NOT NULL,
                      test_level VARCHAR(30) NOT NULL,
                      created_at TIMESTAMP NOT NULL,
                      updated_at TIMESTAMP,
                      CONSTRAINT chk_test_skill_type
                          CHECK (skill_type IN ('LISTENING', 'READING', 'SPEAKING', 'WRITING')),
                      CONSTRAINT chk_test_access_level
                          CHECK (access_level IN ('FREE', 'VIP')),
                      CONSTRAINT chk_test_level
                          CHECK (test_level IN (
                                                'A1', 'A2', 'B1', 'B2', 'C1', 'C2',
                                                'BEGINNER', 'INTERMEDIATE', 'ADVANCED'
                              )),
                      CONSTRAINT chk_test_duration
                          CHECK (duration_minutes > 0)
);

-- 3. TEST CONTENT
CREATE TABLE test_content (
                              id UUID PRIMARY KEY,
                              title VARCHAR(255) NOT NULL,
                              order_index INT,
                              question_type VARCHAR(30),
                              media_url VARCHAR(1000),
                              passage_content CLOB,
                              test_id UUID NOT NULL,
                              CONSTRAINT fk_test_content_test
                                  FOREIGN KEY (test_id)
                                      REFERENCES test(id)
                                      ON DELETE CASCADE,
                              CONSTRAINT chk_test_content_question_type
                                  CHECK (
                                      question_type IS NULL OR question_type IN (
                                                                                 'MULTIPLE_CHOICE',
                                                                                 'MATCHING_HEADING',
                                                                                 'TRUE_FALSE_NOT_GIVEN',
                                                                                 'FILL_IN_THE_BLANK',
                                                                                 'OPEN_ENDED'
                                          )
                                      )
);

-- 4. QUESTION
CREATE TABLE question (
                          id UUID PRIMARY KEY,
                          question_content CLOB NOT NULL,
                          correct_answer VARCHAR(255),
                          order_index INT,
                          test_content_id UUID NOT NULL,
                          CONSTRAINT fk_question_test_content
                              FOREIGN KEY (test_content_id)
                                  REFERENCES test_content(id)
                                  ON DELETE CASCADE
);

-- 5. QUESTION OPTION
CREATE TABLE question_option (
                                 id UUID PRIMARY KEY,
                                 option_content CLOB NOT NULL,
                                 order_index INT,
                                 question_id UUID NOT NULL,
                                 CONSTRAINT fk_question_option_question
                                     FOREIGN KEY (question_id)
                                         REFERENCES question(id)
                                         ON DELETE CASCADE
);

-- 6. TEST RESULT
CREATE TABLE test_result (
                             id UUID PRIMARY KEY,
                             account_id UUID NOT NULL,
                             test_id UUID NOT NULL,
                             score DOUBLE PRECISION,
                             correct_answers INT,
                             total_questions INT,
                             status VARCHAR(30),
                             started_at TIMESTAMP,
                             completed_at TIMESTAMP,
                             CONSTRAINT fk_test_result_account
                                 FOREIGN KEY (account_id)
                                     REFERENCES account(id),
                             CONSTRAINT fk_test_result_test
                                 FOREIGN KEY (test_id)
                                     REFERENCES test(id)
                                     ON DELETE CASCADE,
                             CONSTRAINT chk_test_result_status
                                 CHECK (status IS NULL OR status IN ('IN_PROGRESS', 'COMPLETED'))
);

-- 7. USER ANSWER
-- A UserAnswer depends on both its TestResult and its Question.
-- Deleting either parent removes the corresponding UserAnswer.
CREATE TABLE user_answer (
                             id UUID PRIMARY KEY,
                             test_result_id UUID NOT NULL,
                             question_id UUID NOT NULL,
                             user_answer CLOB,
                             is_correct BOOLEAN,
                             CONSTRAINT fk_user_answer_test_result
                                 FOREIGN KEY (test_result_id)
                                     REFERENCES test_result(id)
                                     ON DELETE CASCADE,
                             CONSTRAINT fk_user_answer_question
                                 FOREIGN KEY (question_id)
                                     REFERENCES question(id)
                                     ON DELETE CASCADE,
                             CONSTRAINT uq_user_answer_result_question
                                 UNIQUE (test_result_id, question_id)
);

-- 8. FOLDER VOCABULARY
CREATE TABLE folder_vocabulary (
                                   id UUID PRIMARY KEY,
                                   account_id UUID NOT NULL,
                                   folder_name VARCHAR(255) NOT NULL,
                                   created_at TIMESTAMP,
                                   CONSTRAINT fk_folder_vocabulary_account
                                       FOREIGN KEY (account_id)
                                           REFERENCES account(id)
                                           ON DELETE CASCADE
);

-- 9. FLASH CARD
CREATE TABLE flash_card (
                            id UUID PRIMARY KEY,
                            word VARCHAR(255) NOT NULL,
                            meaning CLOB,
                            example CLOB,
                            audio_url VARCHAR(1000),
                            image_url VARCHAR(1000),
                            review_count INT,
                            interval_days INT,
                            next_review_at TIMESTAMP,
                            last_review_at TIMESTAMP,
                            folder_vocabulary_id UUID NOT NULL,
                            CONSTRAINT fk_flash_card_folder
                                FOREIGN KEY (folder_vocabulary_id)
                                    REFERENCES folder_vocabulary(id)
                                    ON DELETE CASCADE
);

-- 10. REFRESH TOKEN
CREATE TABLE refresh_token (
                               id UUID PRIMARY KEY,
                               token VARCHAR(500) NOT NULL UNIQUE,
                               account_id UUID NOT NULL,
                               expiry_date TIMESTAMP NOT NULL,
                               revoked BOOLEAN NOT NULL DEFAULT FALSE,
                               created_at TIMESTAMP NOT NULL,

                               CONSTRAINT fk_refresh_token_account
                                   FOREIGN KEY (account_id)
                                       REFERENCES account(id)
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

CREATE INDEX idx_user_answer_question_id
    ON user_answer(question_id);

CREATE INDEX idx_folder_vocabulary_account_id
    ON folder_vocabulary(account_id);

CREATE INDEX idx_flash_card_folder_id
    ON flash_card(folder_vocabulary_id);

CREATE INDEX idx_refresh_token_account_id
    ON refresh_token(account_id);
