-- =====================================================
-- ENGLISH LEARNING APPLICATION - H2 SEED DATA
-- Insert order follows foreign-key dependencies.
-- Enum strings must exactly match the Java enum constants.
-- =====================================================

-- 1. ACCOUNT
INSERT INTO account (
    id, name, email, google_id, role, subscription_plan,
    created_at, updated_at, subscription_expires_at, status
) VALUES
    (
        '00000000-0000-0000-0000-000000000001',
        'Demo User',
        'demo.user@example.com',
        'google-demo-001',
        'USER',
        'FREE',
        TIMESTAMP '2026-01-01 08:00:00',
        TIMESTAMP '2026-01-01 08:00:00',
        NULL,
        'ACTIVE'
    );

-- 2. TEST
INSERT INTO test (
    id, title, description, skill_type, access_level,
    duration_minutes, test_level, created_at, updated_at
) VALUES
      (
          '00000000-0000-0000-0000-000000000101',
          'Reading Fundamentals',
          'A basic reading comprehension test.',
          'READING', 'FREE', 30, 'BEGINNER',
          TIMESTAMP '2026-01-01 08:00:00',
          TIMESTAMP '2026-01-01 08:00:00'
      ),
      (
          '00000000-0000-0000-0000-000000000102',
          'Listening Practice',
          'Practice understanding spoken English.',
          'LISTENING', 'FREE', 25, 'A2',
          TIMESTAMP '2026-01-02 08:00:00',
          TIMESTAMP '2026-01-02 08:00:00'
      ),
      (
          '00000000-0000-0000-0000-000000000103',
          'Academic Reading',
          'Intermediate academic reading comprehension.',
          'READING', 'VIP', 45, 'INTERMEDIATE',
          TIMESTAMP '2026-01-03 08:00:00',
          TIMESTAMP '2026-01-03 08:00:00'
      ),
      (
          '00000000-0000-0000-0000-000000000104',
          'Advanced English Practice',
          'Advanced English comprehension and vocabulary.',
          'WRITING', 'VIP', 60, 'ADVANCED',
          TIMESTAMP '2026-01-04 08:00:00',
          TIMESTAMP '2026-01-04 08:00:00'
      );

-- 3. TEST CONTENT
INSERT INTO test_content (
    id, title, order_index, question_type, media_url,
    passage_content, test_id
) VALUES
      (
          '00000000-0000-0000-0000-000000000201',
          'Reading Passage 1',
          1,
          'MULTIPLE_CHOICE',
          NULL,
          'This is a short sample reading passage for demonstration.',
          '00000000-0000-0000-0000-000000000101'
      ),
      (
          '00000000-0000-0000-0000-000000000202',
          'Listening Section 1',
          1,
          'TRUE_FALSE_NOT_GIVEN',
          'https://example.com/audio/listening-1.mp3',
          NULL,
          '00000000-0000-0000-0000-000000000102'
      );

-- 4. QUESTION
INSERT INTO question (
    id, question_content, correct_answer, order_index, test_content_id
) VALUES
      (
          '00000000-0000-0000-0000-000000000301',
          'What is the main idea of the passage?',
          'A',
          1,
          '00000000-0000-0000-0000-000000000201'
      ),
      (
          '00000000-0000-0000-0000-000000000302',
          'The speaker works in a hospital.',
          'TRUE',
          1,
          '00000000-0000-0000-0000-000000000202'
      );

-- 5. QUESTION OPTION
INSERT INTO question_option (
    id, option_content, order_index, question_id
) VALUES
      (
          '00000000-0000-0000-0000-000000000401',
          'The importance of reading habits',
          1,
          '00000000-0000-0000-0000-000000000301'
      ),
      (
          '00000000-0000-0000-0000-000000000402',
          'The history of transportation',
          2,
          '00000000-0000-0000-0000-000000000301'
      ),
      (
          '00000000-0000-0000-0000-000000000403',
          'The development of modern technology',
          3,
          '00000000-0000-0000-0000-000000000301'
      );

-- 6. TEST RESULT
INSERT INTO test_result (
    id, account_id, test_id, score, correct_answers,
    total_questions, status, started_at, completed_at
) VALUES
      (
          '00000000-0000-0000-0000-000000000501',
          '00000000-0000-0000-0000-000000000001',
          '00000000-0000-0000-0000-000000000101',
          100.00,
          1,
          1,
          'COMPLETED',
          TIMESTAMP '2026-01-10 09:00:00',
          TIMESTAMP '2026-01-10 09:20:00'
      ),
      (
          '00000000-0000-0000-0000-000000000502',
          '00000000-0000-0000-0000-000000000001',
          '00000000-0000-0000-0000-000000000102',
          NULL,
          0,
          1,
          'IN_PROGRESS',
          TIMESTAMP '2026-01-11 10:00:00',
          NULL
      );

-- 7. USER ANSWER
INSERT INTO user_answer (
    id, test_result_id, question_id, user_answer, is_correct
) VALUES
      (
          '00000000-0000-0000-0000-000000000601',
          '00000000-0000-0000-0000-000000000501',
          '00000000-0000-0000-0000-000000000301',
          'A',
          TRUE
      ),
      (
          '00000000-0000-0000-0000-000000000602',
          '00000000-0000-0000-0000-000000000502',
          '00000000-0000-0000-0000-000000000302',
          'TRUE',
          TRUE
      );

-- 8. FOLDER VOCABULARY
INSERT INTO folder_vocabulary (
    id, account_id, folder_name, created_at
) VALUES
    (
        '00000000-0000-0000-0000-000000000701',
        '00000000-0000-0000-0000-000000000001',
        'IELTS Vocabulary',
        TIMESTAMP '2026-01-05 08:00:00'
    );

-- 9. FLASH CARD
INSERT INTO flash_card (
    id, word, meaning, example, audio_url, image_url,
    review_count, interval_days, next_review_at, last_review_at,
    folder_vocabulary_id
) VALUES
    (
        '00000000-0000-0000-0000-000000000801',
        'comprehension',
        'The ability to understand something.',
        'Reading comprehension is an important academic skill.',
        NULL,
        NULL,
        0,
        0,
        NULL,
        NULL,
        '00000000-0000-0000-0000-000000000701'
    );
