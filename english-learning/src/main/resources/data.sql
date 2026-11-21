
-- =====================================================
-- ENGLISH LEARNING APPLICATION - H2 SEED DATA
-- Original data preserved + additional realistic data.
-- Insert order follows foreign-key dependencies.
-- =====================================================

-- 1. ACCOUNT
-- Keep original account and add 2 accounts.
INSERT INTO account (
    id, name, email, google_id, role, subscription_plan,
    created_at, updated_at, subscription_expires_at, status
) VALUES
      ('00000000-0000-0000-0000-000000000001', 'Demo User', 'demo.user@example.com', 'google-demo-001', 'USER', 'FREE', TIMESTAMP '2026-01-01 08:00:00', TIMESTAMP '2026-01-01 08:00:00', NULL, 'ACTIVE'),
      ('00000000-0000-0000-0000-000000000002', 'Sarah Johnson', 'sarah.johnson@example.com', 'google-demo-002', 'USER', 'VIP', TIMESTAMP '2026-01-05 09:15:00', TIMESTAMP '2026-06-18 14:20:00', TIMESTAMP '2027-01-05 09:15:00', 'ACTIVE'),
      ('00000000-0000-0000-0000-000000000003', 'Michael Chen', 'michael.chen@example.com', 'google-demo-003', 'USER', 'FREE', TIMESTAMP '2026-02-10 11:00:00', TIMESTAMP '2026-06-20 16:45:00', NULL, 'ACTIVE');


-- 2. TEST
-- Keep original 4 tests and add 4 tests.
INSERT INTO test (
    id, title, description, skill_type, access_level,
    duration_minutes, test_level, created_at, updated_at
) VALUES
      ('00000000-0000-0000-0000-000000000101', 'Reading Fundamentals', 'A basic reading comprehension test.', 'READING', 'FREE', 30, 'BEGINNER', TIMESTAMP '2026-01-01 08:00:00', TIMESTAMP '2026-01-01 08:00:00'),
      ('00000000-0000-0000-0000-000000000102', 'Listening Practice', 'Practice understanding spoken English.', 'LISTENING', 'FREE', 25, 'A2', TIMESTAMP '2026-01-02 08:00:00', TIMESTAMP '2026-01-02 08:00:00'),
      ('00000000-0000-0000-0000-000000000103', 'Academic Reading', 'Intermediate academic reading comprehension.', 'READING', 'VIP', 45, 'INTERMEDIATE', TIMESTAMP '2026-01-03 08:00:00', TIMESTAMP '2026-01-03 08:00:00'),
      ('00000000-0000-0000-0000-000000000104', 'Advanced English Practice', 'Advanced English comprehension and vocabulary.', 'WRITING', 'VIP', 60, 'ADVANCED', TIMESTAMP '2026-01-04 08:00:00', TIMESTAMP '2026-01-04 08:00:00'),

      ('00000000-0000-0000-0000-000000000105', 'Everyday English Communication', 'Practice common conversations and practical English expressions.', 'SPEAKING', 'FREE', 30, 'A2', TIMESTAMP '2026-01-10 08:00:00', TIMESTAMP '2026-01-10 08:00:00'),
      ('00000000-0000-0000-0000-000000000106', 'IELTS Listening Section 2', 'Practice listening for specific information in everyday situations.', 'LISTENING', 'VIP', 40, 'B1', TIMESTAMP '2026-01-12 08:00:00', TIMESTAMP '2026-01-12 08:00:00'),
      ('00000000-0000-0000-0000-000000000107', 'Technology and Society', 'Explore reading comprehension through technology-related topics.', 'READING', 'VIP', 45, 'B2', TIMESTAMP '2026-01-15 08:00:00', TIMESTAMP '2026-01-15 08:00:00'),
      ('00000000-0000-0000-0000-000000000108', 'Business English Writing', 'Practice professional communication and business writing.', 'WRITING', 'FREE', 35, 'B1', TIMESTAMP '2026-01-18 08:00:00', TIMESTAMP '2026-01-18 08:00:00');


-- 3. TEST CONTENT
-- Keep original 2 contents and add 6 contents.
INSERT INTO test_content (
    id, title, order_index, question_type, media_url,
    passage_content, test_id
) VALUES
-- Original data
('00000000-0000-0000-0000-000000000201', 'Reading Passage 1', 1, 'MULTIPLE_CHOICE', NULL,
 'This is a short sample reading passage for demonstration.',
 '00000000-0000-0000-0000-000000000101'),

('00000000-0000-0000-0000-000000000202', 'Listening Section 1', 1, 'TRUE_FALSE_NOT_GIVEN',
 'https://example.com/audio/listening-1.mp3', NULL,
 '00000000-0000-0000-0000-000000000102'),

-- Additional data
('00000000-0000-0000-0000-000000000203', 'The Benefits of Online Education', 1, 'MULTIPLE_CHOICE', NULL,
 'Online education has become increasingly popular due to its flexibility and accessibility. Students can attend courses from different locations and organize their study schedules according to their personal needs. Digital learning platforms also provide interactive exercises, recorded lectures and immediate feedback. However, successful online learning requires self-discipline, time management and reliable internet access.',
 '00000000-0000-0000-0000-000000000103'),

('00000000-0000-0000-0000-000000000204', 'Writing a Professional Email', 1, 'MULTIPLE_CHOICE', NULL,
 'Professional emails are an essential part of workplace communication. A good email should have a clear subject line, an appropriate greeting and a concise message. Writers should organize information logically and maintain a polite tone. Before sending an email, it is important to check grammar, spelling and recipient information.',
 '00000000-0000-0000-0000-000000000104'),

('00000000-0000-0000-0000-000000000205', 'Introducing Yourself', 1, 'MULTIPLE_CHOICE', NULL,
 'When introducing yourself in a professional environment, you should provide your name, background and relevant interests. For example, a university student may explain their major, current projects and career goals. Clear and confident communication helps create a positive first impression.',
 '00000000-0000-0000-0000-000000000105'),

('00000000-0000-0000-0000-000000000206', 'Booking a Flight', 1, 'TRUE_FALSE_NOT_GIVEN',
 'https://example.com/audio/booking-flight.mp3', NULL,
 '00000000-0000-0000-0000-000000000106'),

('00000000-0000-0000-0000-000000000207', 'Artificial Intelligence in Daily Life', 1, 'MULTIPLE_CHOICE', NULL,
 'Artificial intelligence is increasingly integrated into everyday activities. Recommendation systems suggest products and entertainment based on user preferences. Navigation applications analyze traffic conditions to suggest suitable routes. AI can also support healthcare professionals and improve business operations. Despite these benefits, concerns about privacy, accuracy and responsible use remain important.',
 '00000000-0000-0000-0000-000000000107'),

('00000000-0000-0000-0000-000000000208', 'Business Meeting Etiquette', 1, 'MULTIPLE_CHOICE', NULL,
 'Effective business meetings require preparation, punctuality and active participation. Participants should review the agenda before the meeting and communicate their ideas clearly. Listening carefully to other opinions is equally important. At the end of a meeting, the team should summarize decisions and assign responsibilities.',
 '00000000-0000-0000-0000-000000000108');


-- 4. QUESTION
-- Keep original 2 questions and add 12 questions.
INSERT INTO question (
    id, question_content, correct_answer, order_index, test_content_id
) VALUES
-- Original data
('00000000-0000-0000-0000-000000000301', 'What is the main idea of the passage?', 'A', 1, '00000000-0000-0000-0000-000000000201'),
('00000000-0000-0000-0000-000000000302', 'The speaker works in a hospital.', 'TRUE', 1, '00000000-0000-0000-0000-000000000202'),

-- Online Education
('00000000-0000-0000-0000-000000000303', 'What is one advantage of online education?', 'B', 1, '00000000-0000-0000-0000-000000000203'),
('00000000-0000-0000-0000-000000000304', 'What is required for successful online learning?', 'C', 2, '00000000-0000-0000-0000-000000000203'),

-- Professional Email
('00000000-0000-0000-0000-000000000305', 'Which element should a professional email contain?', 'A', 1, '00000000-0000-0000-0000-000000000204'),
('00000000-0000-0000-0000-000000000306', 'What should writers check before sending an email?', 'B', 2, '00000000-0000-0000-0000-000000000204'),

-- Introducing Yourself
('00000000-0000-0000-0000-000000000307', 'What information is appropriate when introducing yourself professionally?', 'A', 1, '00000000-0000-0000-0000-000000000205'),
('00000000-0000-0000-0000-000000000308', 'Why is clear communication important?', 'C', 2, '00000000-0000-0000-0000-000000000205'),

-- Booking a Flight
('00000000-0000-0000-0000-000000000309', 'The passenger wants to book a flight for two people.', 'TRUE', 1, '00000000-0000-0000-0000-000000000206'),
('00000000-0000-0000-0000-000000000310', 'The flight departs at 9:30 in the morning.', 'NOT GIVEN', 2, '00000000-0000-0000-0000-000000000206'),

-- Artificial Intelligence
('00000000-0000-0000-0000-000000000311', 'How do recommendation systems use artificial intelligence?', 'B', 1, '00000000-0000-0000-0000-000000000207'),
('00000000-0000-0000-0000-000000000312', 'Which concern about AI is mentioned in the passage?', 'A', 2, '00000000-0000-0000-0000-000000000207'),

-- Business Meeting
('00000000-0000-0000-0000-000000000313', 'What should participants do before a business meeting?', 'C', 1, '00000000-0000-0000-0000-000000000208'),
('00000000-0000-0000-0000-000000000314', 'What should happen at the end of a meeting?', 'B', 2, '00000000-0000-0000-0000-000000000208');


-- 5. QUESTION OPTION
-- Keep original 3 options and add options for new multiple-choice questions.
INSERT INTO question_option (
    id, option_content, order_index, question_id
) VALUES
-- Original options
('00000000-0000-0000-0000-000000000401', 'The importance of reading habits', 1, '00000000-0000-0000-0000-000000000301'),
('00000000-0000-0000-0000-000000000402', 'The history of transportation', 2, '00000000-0000-0000-0000-000000000301'),
('00000000-0000-0000-0000-000000000403', 'The development of modern technology', 3, '00000000-0000-0000-0000-000000000301'),

-- Question 303
('00000000-0000-0000-0000-000000000404', 'Lower education costs in every situation', 1, '00000000-0000-0000-0000-000000000303'),
('00000000-0000-0000-0000-000000000405', 'Flexible schedules and accessibility', 2, '00000000-0000-0000-0000-000000000303'),
('00000000-0000-0000-0000-000000000406', 'No need for independent study', 3, '00000000-0000-0000-0000-000000000303'),

-- Question 304
('00000000-0000-0000-0000-000000000407', 'Advanced programming skills', 1, '00000000-0000-0000-0000-000000000304'),
('00000000-0000-0000-0000-000000000408', 'Professional teaching experience', 2, '00000000-0000-0000-0000-000000000304'),
('00000000-0000-0000-0000-000000000409', 'Self-discipline and time management', 3, '00000000-0000-0000-0000-000000000304'),

-- Question 305
('00000000-0000-0000-0000-000000000410', 'A clear subject line', 1, '00000000-0000-0000-0000-000000000305'),
('00000000-0000-0000-0000-000000000411', 'A personal photograph', 2, '00000000-0000-0000-0000-000000000305'),
('00000000-0000-0000-0000-000000000412', 'An informal greeting in every situation', 3, '00000000-0000-0000-0000-000000000305'),

-- Question 306
('00000000-0000-0000-0000-000000000413', 'Only the email subject', 1, '00000000-0000-0000-0000-000000000306'),
('00000000-0000-0000-0000-000000000414', 'Grammar, spelling and recipient information', 2, '00000000-0000-0000-0000-000000000306'),
('00000000-0000-0000-0000-000000000415', 'The recipient personal background', 3, '00000000-0000-0000-0000-000000000306'),

-- Question 307
('00000000-0000-0000-0000-000000000416', 'Your name, background and interests', 1, '00000000-0000-0000-0000-000000000307'),
('00000000-0000-0000-0000-000000000417', 'Your private account password', 2, '00000000-0000-0000-0000-000000000307'),
('00000000-0000-0000-0000-000000000418', 'Unrelated personal information', 3, '00000000-0000-0000-0000-000000000307'),

-- Question 308
('00000000-0000-0000-0000-000000000419', 'It makes every conversation shorter', 1, '00000000-0000-0000-0000-000000000308'),
('00000000-0000-0000-0000-000000000420', 'It eliminates the need for preparation', 2, '00000000-0000-0000-0000-000000000308'),
('00000000-0000-0000-0000-000000000421', 'It helps create a positive first impression', 3, '00000000-0000-0000-0000-000000000308'),

-- Question 311
('00000000-0000-0000-0000-000000000422', 'By randomly selecting products', 1, '00000000-0000-0000-0000-000000000311'),
('00000000-0000-0000-0000-000000000423', 'By analyzing user preferences', 2, '00000000-0000-0000-0000-000000000311'),
('00000000-0000-0000-0000-000000000424', 'By preventing users from accessing content', 3, '00000000-0000-0000-0000-000000000311'),

-- Question 312
('00000000-0000-0000-0000-000000000425', 'Privacy and accuracy', 1, '00000000-0000-0000-0000-000000000312'),
('00000000-0000-0000-0000-000000000426', 'Lack of internet cables', 2, '00000000-0000-0000-0000-000000000312'),
('00000000-0000-0000-0000-000000000427', 'The disappearance of mobile devices', 3, '00000000-0000-0000-0000-000000000312'),

-- Question 313
('00000000-0000-0000-0000-000000000428', 'Avoid communicating with colleagues', 1, '00000000-0000-0000-0000-000000000313'),
('00000000-0000-0000-0000-000000000429', 'Prepare a final report immediately', 2, '00000000-0000-0000-0000-000000000313'),
('00000000-0000-0000-0000-000000000430', 'Review the meeting agenda', 3, '00000000-0000-0000-0000-000000000313'),

-- Question 314
('00000000-0000-0000-0000-000000000431', 'Start another unrelated discussion', 1, '00000000-0000-0000-0000-000000000314'),
('00000000-0000-0000-0000-000000000432', 'Summarize decisions and assign responsibilities', 2, '00000000-0000-0000-0000-000000000314'),
('00000000-0000-0000-0000-000000000433', 'Cancel all project activities', 3, '00000000-0000-0000-0000-000000000314');


-- 6. TEST RESULT
-- Keep original 2 results.
-- Total: 5 results.
INSERT INTO test_result (
    id, account_id, test_id, score, correct_answers,
    total_questions, status, started_at, completed_at
) VALUES
-- Original data
('00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000101', 100.00, 1, 1, 'COMPLETED', TIMESTAMP '2026-01-10 09:00:00', TIMESTAMP '2026-01-10 09:20:00'),
('00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000102', NULL, 0, 1, 'IN_PROGRESS', TIMESTAMP '2026-01-11 10:00:00', NULL),

-- Additional history
('00000000-0000-0000-0000-000000000503', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000103', 100.00, 2, 2, 'COMPLETED', TIMESTAMP '2026-02-15 09:00:00', TIMESTAMP '2026-02-15 09:38:00'),
('00000000-0000-0000-0000-000000000504', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000105', 50.00, 1, 2, 'COMPLETED', TIMESTAMP '2026-03-02 14:00:00', TIMESTAMP '2026-03-02 14:27:00'),
('00000000-0000-0000-0000-000000000505', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000104', 50.00, 1, 2, 'COMPLETED', TIMESTAMP '2026-03-10 10:00:00', TIMESTAMP '2026-03-10 10:52:00');


-- 7. USER ANSWER
-- Keep original 2 answers and add answers for new history.
INSERT INTO user_answer (
    id, test_result_id, question_id, user_answer, is_correct
) VALUES
-- Original data
('00000000-0000-0000-0000-000000000601', '00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000301', 'A', TRUE),
('00000000-0000-0000-0000-000000000602', '00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000302', 'TRUE', TRUE),

-- Sarah: Academic Reading
('00000000-0000-0000-0000-000000000603', '00000000-0000-0000-0000-000000000503', '00000000-0000-0000-0000-000000000303', 'B', TRUE),
('00000000-0000-0000-0000-000000000604', '00000000-0000-0000-0000-000000000503', '00000000-0000-0000-0000-000000000304', 'C', TRUE),

-- Michael: Speaking
('00000000-0000-0000-0000-000000000605', '00000000-0000-0000-0000-000000000504', '00000000-0000-0000-0000-000000000307', 'A', TRUE),
('00000000-0000-0000-0000-000000000606', '00000000-0000-0000-0000-000000000504', '00000000-0000-0000-0000-000000000308', 'B', FALSE),

-- Demo User: Advanced Writing
('00000000-0000-0000-0000-000000000607', '00000000-0000-0000-0000-000000000505', '00000000-0000-0000-0000-000000000305', 'A', TRUE),
('00000000-0000-0000-0000-000000000608', '00000000-0000-0000-0000-000000000505', '00000000-0000-0000-0000-000000000306', 'A', FALSE);


-- 8. FOLDER VOCABULARY
-- Keep original folder and add 6 folders.
INSERT INTO folder_vocabulary (
    id, account_id, folder_name, created_at
) VALUES
-- Original data
('00000000-0000-0000-0000-000000000701', '00000000-0000-0000-0000-000000000001', 'IELTS Vocabulary', TIMESTAMP '2026-01-05 08:00:00'),

-- Demo User
('00000000-0000-0000-0000-000000000702', '00000000-0000-0000-0000-000000000001', 'Daily English', TIMESTAMP '2026-01-08 09:30:00'),
('00000000-0000-0000-0000-000000000703', '00000000-0000-0000-0000-000000000001', 'Technology and IT', TIMESTAMP '2026-01-12 14:00:00'),

-- Sarah Johnson
('00000000-0000-0000-0000-000000000704', '00000000-0000-0000-0000-000000000002', 'Advanced Vocabulary', TIMESTAMP '2026-02-01 08:00:00'),
('00000000-0000-0000-0000-000000000705', '00000000-0000-0000-0000-000000000002', 'Environment and Society', TIMESTAMP '2026-02-05 10:00:00'),

-- Michael Chen
('00000000-0000-0000-0000-000000000706', '00000000-0000-0000-0000-000000000003', 'Business English', TIMESTAMP '2026-03-01 09:00:00'),
('00000000-0000-0000-0000-000000000707', '00000000-0000-0000-0000-000000000003', 'Common Verbs and Phrases', TIMESTAMP '2026-03-05 15:30:00');


-- 9. FLASH CARD
-- Keep original flash card and add 15 cards.
INSERT INTO flash_card (
    id, word, meaning, example, audio_url, image_url,
    review_count, interval_days, next_review_at, last_review_at,
    folder_vocabulary_id
) VALUES
-- Original data
('00000000-0000-0000-0000-000000000801', 'comprehension', 'The ability to understand something.', 'Reading comprehension is an important academic skill.', NULL, NULL, 0, 0, NULL, NULL, '00000000-0000-0000-0000-000000000701'),

-- IELTS Vocabulary
('00000000-0000-0000-0000-000000000802', 'significant', 'Important or large enough to have an effect.', 'Technology has had a significant impact on modern education.', NULL, NULL, 3, 5, TIMESTAMP '2026-11-26 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000701'),
('00000000-0000-0000-0000-000000000803', 'contribute', 'To help cause or achieve something.', 'Regular exercise contributes to better health.', NULL, NULL, 2, 3, TIMESTAMP '2026-11-24 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000701'),
('00000000-0000-0000-0000-000000000804', 'consequence', 'A result or effect of an action or situation.', 'Environmental pollution can have serious consequences for public health.', NULL, NULL, 4, 7, TIMESTAMP '2026-11-28 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000701'),

-- Daily English
('00000000-0000-0000-0000-000000000805', 'figure out', 'To understand or find the answer to something.', 'I need some time to figure out how this application works.', NULL, NULL, 2, 3, TIMESTAMP '2026-11-24 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000702'),
('00000000-0000-0000-0000-000000000806', 'look forward to', 'To feel excited about something that will happen.', 'I look forward to meeting my new colleagues.', NULL, NULL, 1, 2, TIMESTAMP '2026-11-23 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000702'),
('00000000-0000-0000-0000-000000000807', 'deal with', 'To take action to manage a problem or situation.', 'Employees must learn how to deal with unexpected problems.', NULL, NULL, 3, 5, TIMESTAMP '2026-11-26 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000702'),

-- Technology and IT
('00000000-0000-0000-0000-000000000808', 'algorithm', 'A set of instructions used to solve a problem or perform a task.', 'The search engine uses an algorithm to rank web pages.', NULL, NULL, 3, 7, TIMESTAMP '2026-11-28 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000703'),
('00000000-0000-0000-0000-000000000809', 'database', 'An organized collection of information stored electronically.', 'The application stores customer information in a relational database.', NULL, NULL, 5, 14, TIMESTAMP '2026-12-05 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000703'),
('00000000-0000-0000-0000-000000000810', 'encryption', 'The process of converting information into a protected form.', 'Encryption helps protect sensitive data from unauthorized access.', NULL, NULL, 2, 3, TIMESTAMP '2026-11-24 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000703'),

-- Sarah: Advanced Vocabulary
('00000000-0000-0000-0000-000000000811', 'substantial', 'Large in amount, size or importance.', 'The research provides substantial evidence to support the theory.', NULL, NULL, 5, 14, TIMESTAMP '2026-12-05 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000704'),
('00000000-0000-0000-0000-000000000812', 'undermine', 'To gradually weaken something.', 'A lack of reliable evidence may undermine the argument.', NULL, NULL, 3, 7, TIMESTAMP '2026-11-28 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000704'),

-- Sarah: Environment
('00000000-0000-0000-0000-000000000813', 'sustainable', 'Able to continue without causing serious harm to the environment.', 'Governments should invest in sustainable energy sources.', NULL, NULL, 3, 7, TIMESTAMP '2026-11-28 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000705'),
('00000000-0000-0000-0000-000000000814', 'biodiversity', 'The variety of plant and animal life in an area.', 'Deforestation poses a serious threat to biodiversity.', NULL, NULL, 2, 5, TIMESTAMP '2026-11-26 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000705'),

-- Michael: Business English
('00000000-0000-0000-0000-000000000815', 'negotiate', 'To discuss something in order to reach an agreement.', 'The two companies will negotiate a new business contract.', NULL, NULL, 2, 5, TIMESTAMP '2026-11-26 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000706'),
('00000000-0000-0000-0000-000000000816', 'revenue', 'The total income generated by a business.', 'The company reported an increase in annual revenue.', NULL, NULL, 4, 10, TIMESTAMP '2026-12-01 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000706'),

-- Michael: Common Verbs
('00000000-0000-0000-0000-000000000817', 'carry out', 'To perform or complete a task.', 'The researchers will carry out a series of experiments.', NULL, NULL, 2, 3, TIMESTAMP '2026-11-24 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000707');
