-- =====================================================
-- ENGLISH LEARNING APPLICATION - H2 SEED DATA
-- ACCOUNT + TEST + TEST CONTENT + QUESTION + OPTION
-- =====================================================

-- 1. ACCOUNT (2 ACCOUNTS)
INSERT INTO account (id, name, email, google_id, role, subscription_plan, created_at, updated_at, subscription_expires_at, status) VALUES
('00000000-0000-0000-0000-000000000001', 'Demo User', 'demo.user@example.com', 'google-demo-001', 'ADMIN', 'VIP', TIMESTAMP '2026-01-01 08:00:00', TIMESTAMP '2026-06-20 09:30:00', TIMESTAMP '2027-01-01 08:00:00', 'ACTIVE'),
('00000000-0000-0000-0000-000000000002', 'Sarah Johnson', 'sarah.johnson@example.com', 'google-demo-002', 'USER', 'VIP', TIMESTAMP '2026-01-05 09:15:00', TIMESTAMP '2026-06-18 14:20:00', TIMESTAMP '2027-01-05 09:15:00', 'ACTIVE');

-- 2. TEST (4 TESTS)
INSERT INTO test (id, title, description, skill_type, access_level, duration_minutes, test_level, created_at, updated_at) VALUES
('00000000-0000-0000-0000-000000000101', 'Reading: The Future of Urban Living', 'Explore how modern cities are adapting to population growth, environmental challenges and new technologies through a series of reading comprehension exercises.', 'READING', 'FREE', 35, 'B1', TIMESTAMP '2026-01-10 08:00:00', TIMESTAMP '2026-06-01 10:00:00'),
('00000000-0000-0000-0000-000000000102', 'Listening: A Journey Through the UK', 'Listen to everyday conversations and travel announcements involving hotel reservations, transportation and sightseeing in the United Kingdom.', 'LISTENING', 'FREE', 30, 'A2', TIMESTAMP '2026-01-12 08:00:00', TIMESTAMP '2026-06-02 10:00:00'),
('00000000-0000-0000-0000-000000000103', 'Speaking: Work and Lifestyle', 'Develop speaking skills by discussing professional experiences, work-life balance, personal interests and future career ambitions.', 'SPEAKING', 'VIP', 25, 'B2', TIMESTAMP '2026-01-15 08:00:00', TIMESTAMP '2026-06-05 10:00:00'),
('00000000-0000-0000-0000-000000000104', 'Writing: Education in the Digital Age', 'Practice expressing opinions and developing structured arguments about online education, digital learning tools and the future of education.', 'WRITING', 'VIP', 50, 'B2', TIMESTAMP '2026-01-18 08:00:00', TIMESTAMP '2026-06-08 10:00:00');

-- 3. TEST CONTENT (8 CONTENTS - 2 PER TEST)
INSERT INTO test_content (id, title, order_index, question_type, media_url, passage_content, test_id) VALUES
-- TEST 101: READING
('00000000-0000-0000-0000-000000000201', 'Part 1 - Sustainable Cities', 1, 'MULTIPLE_CHOICE', NULL, 'As urban populations continue to grow, cities around the world are facing increasing pressure on housing, transportation and public services. Many governments are investing in sustainable urban development to improve the quality of life for residents. One important strategy is the expansion of public transportation systems. Reliable buses, trains and cycling networks can reduce traffic congestion and air pollution. Some cities are also introducing green spaces, including public parks and rooftop gardens, to improve air quality and provide recreational areas. In addition, energy-efficient buildings are becoming increasingly common. These buildings use better insulation, natural lighting and renewable energy sources to reduce electricity consumption. Although sustainable development requires significant investment, it can create healthier and more livable communities in the long term.', '00000000-0000-0000-0000-000000000101'),
('00000000-0000-0000-0000-000000000202', 'Part 2 - Technology and Urban Transport', 2, 'TRUE_FALSE_NOT_GIVEN', NULL, 'Technology is playing an increasingly important role in urban transportation. Many cities now use intelligent traffic management systems to monitor road conditions and adjust traffic signals. These systems can help reduce delays and improve road safety. Mobile applications also allow passengers to check public transport schedules, purchase tickets and receive updates about service disruptions. Some cities have introduced electric buses to reduce emissions from public transportation. However, technological improvements alone cannot solve every transportation problem. Urban planners must also consider population density, accessibility and the needs of people with disabilities. Successful transportation systems require cooperation between governments, businesses and local communities.', '00000000-0000-0000-0000-000000000101'),

-- TEST 102: LISTENING
('00000000-0000-0000-0000-000000000203', 'Part 1 - Booking a Hotel Room', 1, 'MULTIPLE_CHOICE', 'https://example.com/audio/hotel-booking.mp3', 'Receptionist: Good morning, Riverside Hotel. How can I help you? Customer: Hello. I would like to book a double room for two nights, from Friday the 14th of August. Receptionist: Certainly. Would you prefer a room overlooking the river or the garden? Customer: The river view, please. Does the room include breakfast? Receptionist: Yes, breakfast is included and is served between seven and ten in the morning. Customer: Great. How much does it cost per night? Receptionist: It is 120 pounds per night, including breakfast. Customer: That sounds good. I would like to make the reservation. Receptionist: Of course. May I have your full name, please?', '00000000-0000-0000-0000-000000000102'),
('00000000-0000-0000-0000-000000000204', 'Part 2 - A Guided Tour of London', 2, 'MULTIPLE_CHOICE', 'https://example.com/audio/london-tour.mp3', 'Tour Guide: Good morning, everyone, and welcome to our London city tour. We will begin at Trafalgar Square at nine thirty. Our first destination is Buckingham Palace, where you will have time to take photographs. We will then travel by coach to the Tower of London. The journey usually takes around twenty minutes, depending on traffic. Lunch will be served at a traditional British restaurant near the river at one o clock. In the afternoon, we will visit the British Museum. Please remember that entrance to the museum is included in your tour ticket, but drinks and personal purchases are not. We expect to return to Trafalgar Square at approximately five thirty.', '00000000-0000-0000-0000-000000000102'),

-- TEST 103: SPEAKING
('00000000-0000-0000-0000-000000000205', 'Part 1 - Professional Life', 1, 'OPEN_ENDED', NULL, 'In this section, candidates are asked to discuss their professional lives and workplace experiences. Topics include current employment, daily responsibilities, relationships with colleagues and professional development. Candidates should provide relevant details and explain their opinions using complete sentences. They should also support their answers with personal examples where appropriate.', '00000000-0000-0000-0000-000000000103'),
('00000000-0000-0000-0000-000000000206', 'Part 2 - Work-Life Balance', 2, 'OPEN_ENDED', NULL, 'Describe a time when you successfully balanced your work or studies with your personal life. You should explain what your responsibilities were, how you organized your schedule, what challenges you experienced and what you learned from the situation. You should also discuss why maintaining a healthy work-life balance is important in modern society.', '00000000-0000-0000-0000-000000000103'),

-- TEST 104: WRITING
('00000000-0000-0000-0000-000000000207', 'Part 1 - Advantages and Disadvantages', 1, 'OPEN_ENDED', NULL, 'Online education has become increasingly popular because it allows students to access learning materials from almost anywhere. Digital platforms offer recorded lectures, interactive exercises and opportunities to communicate with teachers. However, online learning also presents challenges. Some students find it difficult to maintain motivation without face-to-face interaction, while others experience technical problems or limited internet access. Write a response discussing the advantages and disadvantages of online education. Include relevant examples to support your ideas.', '00000000-0000-0000-0000-000000000104'),
('00000000-0000-0000-0000-000000000208', 'Part 2 - Opinion Essay', 2, 'OPEN_ENDED', NULL, 'Some people believe that technology will eventually replace traditional classrooms, while others argue that face-to-face education will always remain essential. Technology has already changed how students access information and communicate with teachers. Nevertheless, traditional classrooms provide opportunities for direct interaction, collaboration and immediate feedback. Write an essay discussing both perspectives and give your own opinion. Support your argument with explanations and relevant examples.', '00000000-0000-0000-0000-000000000104');

-- 4. QUESTION (32 QUESTIONS - 4 PER TEST CONTENT)
-- Lưu ý: Các câu MULTIPLE_CHOICE (301-304, 309-316) đã chuyển correct_answer sang UUID của QuestionOption
INSERT INTO question (id, question_content, correct_answer, order_index, test_content_id) VALUES
-- TEST 101 - PART 1: SUSTAINABLE CITIES
('00000000-0000-0000-0000-000000000301', 'What is one major challenge caused by growing urban populations?', '00000000-0000-0000-0000-000000000402', 1, '00000000-0000-0000-0000-000000000201'),
('00000000-0000-0000-0000-000000000302', 'How can public transportation help improve urban environments?', '00000000-0000-0000-0000-000000000405', 2, '00000000-0000-0000-0000-000000000201'),
('00000000-0000-0000-0000-000000000303', 'Why are green spaces introduced into modern cities?', '00000000-0000-0000-0000-000000000411', 3, '00000000-0000-0000-0000-000000000201'),
('00000000-0000-0000-0000-000000000304', 'What is one feature of energy-efficient buildings?', '00000000-0000-0000-0000-000000000416', 4, '00000000-0000-0000-0000-000000000201'),

-- TEST 101 - PART 2: TECHNOLOGY AND URBAN TRANSPORT
('00000000-0000-0000-0000-000000000305', 'Intelligent traffic systems can adjust traffic signals according to road conditions.', 'TRUE', 1, '00000000-0000-0000-0000-000000000202'),
('00000000-0000-0000-0000-000000000306', 'Mobile applications allow passengers to purchase public transport tickets.', 'TRUE', 2, '00000000-0000-0000-0000-000000000202'),
('00000000-0000-0000-0000-000000000307', 'All cities have completely replaced traditional buses with electric buses.', 'NOT GIVEN', 3, '00000000-0000-0000-0000-000000000202'),
('00000000-0000-0000-0000-000000000308', 'Technology alone can solve every transportation problem in modern cities.', 'FALSE', 4, '00000000-0000-0000-0000-000000000202'),

-- TEST 102 - PART 1: BOOKING A HOTEL ROOM
('00000000-0000-0000-0000-000000000309', 'How many nights does the customer want to book?', '00000000-0000-0000-0000-000000000418', 1, '00000000-0000-0000-0000-000000000203'),
('00000000-0000-0000-0000-000000000310', 'Which type of hotel room does the customer prefer?', '00000000-0000-0000-0000-000000000421', 2, '00000000-0000-0000-0000-000000000203'),
('00000000-0000-0000-0000-000000000311', 'At what time is breakfast served?', '00000000-0000-0000-0000-000000000427', 3, '00000000-0000-0000-0000-000000000203'),
('00000000-0000-0000-0000-000000000312', 'How much does the room cost per night?', '00000000-0000-0000-0000-000000000432', 4, '00000000-0000-0000-0000-000000000203'),

-- TEST 102 - PART 2: A GUIDED TOUR OF LONDON
('00000000-0000-0000-0000-000000000313', 'Where does the city tour begin?', '00000000-0000-0000-0000-000000000433', 1, '00000000-0000-0000-0000-000000000204'),
('00000000-0000-0000-0000-000000000314', 'How will the group travel to the Tower of London?', '00000000-0000-0000-0000-000000000438', 2, '00000000-0000-0000-0000-000000000204'),
('00000000-0000-0000-0000-000000000315', 'What is included in the tour ticket?', '00000000-0000-0000-0000-000000000443', 3, '00000000-0000-0000-0000-000000000204'),
('00000000-0000-0000-0000-000000000316', 'Approximately what time will the group return to Trafalgar Square?', '00000000-0000-0000-0000-000000000448', 4, '00000000-0000-0000-0000-000000000204'),

-- TEST 103 - PART 1: PROFESSIONAL LIFE
('00000000-0000-0000-0000-000000000317', 'Describe your current job or field of study and explain why you chose it.', 'I am currently working/studying in software engineering because I enjoy solving practical problems with technology and building useful applications.', 1, '00000000-0000-0000-0000-000000000205'),
('00000000-0000-0000-0000-000000000318', 'What are your main responsibilities during a typical working or studying day?', 'My daily responsibilities include attending team meetings, writing and reviewing code or completing coursework, and collaborating to meet deadlines.', 2, '00000000-0000-0000-0000-000000000205'),
('00000000-0000-0000-0000-000000000319', 'Do you prefer working independently or as part of a team? Why?', 'I enjoy a balance of both: working independently helps me focus deeply on complex tasks, while teamwork allows sharing ideas and solving problems faster.', 3, '00000000-0000-0000-0000-000000000205'),
('00000000-0000-0000-0000-000000000320', 'What professional skill would you most like to improve in the future?', 'I would like to strengthen my public speaking and technical leadership skills so I can present ideas clearly and mentor junior colleagues effectively.', 4, '00000000-0000-0000-0000-000000000205'),

-- TEST 103 - PART 2: WORK-LIFE BALANCE
('00000000-0000-0000-0000-000000000321', 'Describe a situation in which you successfully balanced work or study with your personal life.', 'During my final university project, I created a strict daily schedule that dedicated mornings to research and evenings to exercise and family time.', 1, '00000000-0000-0000-0000-000000000206'),
('00000000-0000-0000-0000-000000000322', 'What responsibilities did you have during that period?', 'I had to complete weekly project milestones, prepare for final exams, and still take care of household duties and personal health.', 2, '00000000-0000-0000-0000-000000000206'),
('00000000-0000-0000-0000-000000000323', 'What challenges did you experience while managing your schedule?', 'The biggest challenge was avoiding burnout when multiple deadlines overlapped, requiring me to prioritize tasks and limit unnecessary distractions.', 3, '00000000-0000-0000-0000-000000000206'),
('00000000-0000-0000-0000-000000000324', 'What did you learn from that experience about maintaining a healthy work-life balance?', 'I learned that consistent rest and personal hobbies actually boost productivity and prevent stress in the long term.', 4, '00000000-0000-0000-0000-000000000206'),

-- TEST 104 - PART 1: ADVANTAGES AND DISADVANTAGES
('00000000-0000-0000-0000-000000000325', 'What is one major advantage of online education mentioned in the passage?', 'Students can access learning materials from almost anywhere at their convenience.', 1, '00000000-0000-0000-0000-000000000207'),
('00000000-0000-0000-0000-000000000326', 'How do digital learning platforms help students access educational materials?', 'They offer recorded lectures, interactive exercises, and online communication with teachers.', 2, '00000000-0000-0000-0000-000000000207'),
('00000000-0000-0000-0000-000000000327', 'What difficulties might students experience when studying online?', 'Some students struggle to stay motivated without face-to-face interaction or face technical issues and limited internet access.', 3, '00000000-0000-0000-0000-000000000207'),
('00000000-0000-0000-0000-000000000328', 'Do you think the advantages of online education outweigh its disadvantages? Explain your opinion.', 'Yes, flexibility and wider access to resources outweigh the drawbacks when learners build strong self-discipline and reliable internet setups.', 4, '00000000-0000-0000-0000-000000000207'),

-- TEST 104 - PART 2: OPINION ESSAY
('00000000-0000-0000-0000-000000000329', 'What are the main reasons some people believe technology could replace traditional classrooms?', 'Technology has already transformed how students access information anytime and communicate quickly with teachers through digital platforms.', 1, '00000000-0000-0000-0000-000000000208'),
('00000000-0000-0000-0000-000000000330', 'What advantages do traditional classrooms provide that online learning may not offer?', 'Traditional classrooms provide direct face-to-face interaction, teamwork collaboration, and immediate feedback from teachers.', 2, '00000000-0000-0000-0000-000000000208'),
('00000000-0000-0000-0000-000000000331', 'How can technology improve communication between teachers and students?', 'Online tools enable instant messaging, recorded feedback, discussion forums, and virtual office hours outside regular class time.', 3, '00000000-0000-0000-0000-000000000208'),
('00000000-0000-0000-0000-000000000332', 'Do you believe traditional classrooms will remain important in the future? Give reasons and examples.', 'Yes, traditional classrooms will remain essential because social interaction and hands-on mentorship cannot be fully replaced by screens.', 4, '00000000-0000-0000-0000-000000000208');

-- 5. QUESTION OPTION (48 OPTIONS - 4 PER MULTIPLE_CHOICE QUESTION)
INSERT INTO question_option (id, option_content, order_index, question_id) VALUES
-- TEST 101 - PART 1: SUSTAINABLE CITIES
-- Question 301 | Correct: 402
('00000000-0000-0000-0000-000000000401', 'A shortage of international tourists', 1, '00000000-0000-0000-0000-000000000301'),
('00000000-0000-0000-0000-000000000402', 'Increasing pressure on housing and public services', 2, '00000000-0000-0000-0000-000000000301'),
('00000000-0000-0000-0000-000000000403', 'A decline in agricultural production', 3, '00000000-0000-0000-0000-000000000301'),
('00000000-0000-0000-0000-000000000404', 'A reduction in international trade', 4, '00000000-0000-0000-0000-000000000301'),

-- Question 302 | Correct: 405
('00000000-0000-0000-0000-000000000405', 'By reducing traffic congestion and air pollution', 1, '00000000-0000-0000-0000-000000000302'),
('00000000-0000-0000-0000-000000000406', 'By increasing the number of private cars', 2, '00000000-0000-0000-0000-000000000302'),
('00000000-0000-0000-0000-000000000407', 'By eliminating the need for urban planning', 3, '00000000-0000-0000-0000-000000000302'),
('00000000-0000-0000-0000-000000000408', 'By encouraging residents to travel longer distances', 4, '00000000-0000-0000-0000-000000000302'),

-- Question 303 | Correct: 411
('00000000-0000-0000-0000-000000000409', 'To provide additional parking spaces', 1, '00000000-0000-0000-0000-000000000303'),
('00000000-0000-0000-0000-000000000410', 'To increase commercial construction', 2, '00000000-0000-0000-0000-000000000303'),
('00000000-0000-0000-0000-000000000411', 'To improve air quality and provide recreational areas', 3, '00000000-0000-0000-0000-000000000303'),
('00000000-0000-0000-0000-000000000412', 'To replace public transportation systems', 4, '00000000-0000-0000-0000-000000000303'),

-- Question 304 | Correct: 416
('00000000-0000-0000-0000-000000000413', 'They require more artificial lighting', 1, '00000000-0000-0000-0000-000000000304'),
('00000000-0000-0000-0000-000000000414', 'They depend entirely on fossil fuels', 2, '00000000-0000-0000-0000-000000000304'),
('00000000-0000-0000-0000-000000000415', 'They use more electricity than traditional buildings', 3, '00000000-0000-0000-0000-000000000304'),
('00000000-0000-0000-0000-000000000416', 'They use insulation, natural lighting and renewable energy', 4, '00000000-0000-0000-0000-000000000304'),

-- TEST 102 - PART 1: BOOKING A HOTEL ROOM
-- Question 309 | Correct: 418
('00000000-0000-0000-0000-000000000417', 'One night', 1, '00000000-0000-0000-0000-000000000309'),
('00000000-0000-0000-0000-000000000418', 'Two nights', 2, '00000000-0000-0000-0000-000000000309'),
('00000000-0000-0000-0000-000000000419', 'Three nights', 3, '00000000-0000-0000-0000-000000000309'),
('00000000-0000-0000-0000-000000000420', 'Four nights', 4, '00000000-0000-0000-0000-000000000309'),

-- Question 310 | Correct: 421
('00000000-0000-0000-0000-000000000421', 'A double room overlooking the river', 1, '00000000-0000-0000-0000-000000000310'),
('00000000-0000-0000-0000-000000000422', 'A single room overlooking the garden', 2, '00000000-0000-0000-0000-000000000310'),
('00000000-0000-0000-0000-000000000423', 'A family room on the ground floor', 3, '00000000-0000-0000-0000-000000000310'),
('00000000-0000-0000-0000-000000000424', 'A suite overlooking the city', 4, '00000000-0000-0000-0000-000000000310'),

-- Question 311 | Correct: 427
('00000000-0000-0000-0000-000000000425', 'From six to eight in the morning', 1, '00000000-0000-0000-0000-000000000311'),
('00000000-0000-0000-0000-000000000426', 'From eight to eleven in the morning', 2, '00000000-0000-0000-0000-000000000311'),
('00000000-0000-0000-0000-000000000427', 'From seven to ten in the morning', 3, '00000000-0000-0000-0000-000000000311'),
('00000000-0000-0000-0000-000000000428', 'From ten to twelve in the morning', 4, '00000000-0000-0000-0000-000000000311'),

-- Question 312 | Correct: 432
('00000000-0000-0000-0000-000000000429', '80 pounds', 1, '00000000-0000-0000-0000-000000000312'),
('00000000-0000-0000-0000-000000000430', '100 pounds', 2, '00000000-0000-0000-0000-000000000312'),
('00000000-0000-0000-0000-000000000431', '110 pounds', 3, '00000000-0000-0000-0000-000000000312'),
('00000000-0000-0000-0000-000000000432', '120 pounds', 4, '00000000-0000-0000-0000-000000000312'),

-- TEST 102 - PART 2: A GUIDED TOUR OF LONDON
-- Question 313 | Correct: 433
('00000000-0000-0000-0000-000000000433', 'Trafalgar Square', 1, '00000000-0000-0000-0000-000000000313'),
('00000000-0000-0000-0000-000000000434', 'Buckingham Palace', 2, '00000000-0000-0000-0000-000000000313'),
('00000000-0000-0000-0000-000000000435', 'The Tower of London', 3, '00000000-0000-0000-0000-000000000313'),
('00000000-0000-0000-0000-000000000436', 'The British Museum', 4, '00000000-0000-0000-0000-000000000313'),

-- Question 314 | Correct: 438
('00000000-0000-0000-0000-000000000437', 'By underground train', 1, '00000000-0000-0000-0000-000000000314'),
('00000000-0000-0000-0000-000000000438', 'By coach', 2, '00000000-0000-0000-0000-000000000314'),
('00000000-0000-0000-0000-000000000439', 'By bicycle', 3, '00000000-0000-0000-0000-000000000314'),
('00000000-0000-0000-0000-000000000440', 'On foot', 4, '00000000-0000-0000-0000-000000000314'),

-- Question 315 | Correct: 443
('00000000-0000-0000-0000-000000000441', 'Lunch at the restaurant', 1, '00000000-0000-0000-0000-000000000315'),
('00000000-0000-0000-0000-000000000442', 'Drinks and personal purchases', 2, '00000000-0000-0000-0000-000000000315'),
('00000000-0000-0000-0000-000000000443', 'Entrance to the British Museum', 3, '00000000-0000-0000-0000-000000000315'),
('00000000-0000-0000-0000-000000000444', 'A private tour guide for the evening', 4, '00000000-0000-0000-0000-000000000315'),

-- Question 316 | Correct: 448
('00000000-0000-0000-0000-000000000445', 'Three thirty in the afternoon', 1, '00000000-0000-0000-0000-000000000316'),
('00000000-0000-0000-0000-000000000446', 'Four thirty in the afternoon', 2, '00000000-0000-0000-0000-000000000316'),
('00000000-0000-0000-0000-000000000447', 'Five o clock in the afternoon', 3, '00000000-0000-0000-0000-000000000316'),
('00000000-0000-0000-0000-000000000448', 'Five thirty in the afternoon', 4, '00000000-0000-0000-0000-000000000316');

-- 6. TEST RESULT
INSERT INTO test_result (id, account_id, test_id, score, correct_answers, total_questions, status, started_at, completed_at) VALUES
('00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000101', 7.50, 6, 8, 'COMPLETED', TIMESTAMP '2026-11-20 09:00:00', TIMESTAMP '2026-11-20 09:25:00'),
('00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000103', NULL, 1, 8, 'IN_PROGRESS', TIMESTAMP '2026-11-24 14:00:00', NULL);

-- 7. USER ANSWER
-- Lưu ý: Dòng 601 (câu 301) đã đổi user_answer từ 'B' sang UUID của option 402
INSERT INTO user_answer (id, test_result_id, question_id, user_answer, is_correct) VALUES
('00000000-0000-0000-0000-000000000601', '00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000402', TRUE),
('00000000-0000-0000-0000-000000000602', '00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000317', 'I am a software developer.', NULL);

-- 8. FOLDER VOCABULARY
INSERT INTO folder_vocabulary (id, account_id, folder_name, created_at) VALUES
('00000000-0000-0000-0000-000000000701', '00000000-0000-0000-0000-000000000001', 'Academic Vocabulary', TIMESTAMP '2026-11-15 08:00:00'),
('00000000-0000-0000-0000-000000000702', '00000000-0000-0000-0000-000000000001', 'Everyday English', TIMESTAMP '2026-11-16 09:30:00'),
('00000000-0000-0000-0000-000000000703', '00000000-0000-0000-0000-000000000002', 'Technology and Innovation', TIMESTAMP '2026-11-17 10:00:00'),
('00000000-0000-0000-0000-000000000704', '00000000-0000-0000-0000-000000000002', 'Business English', TIMESTAMP '2026-11-18 14:00:00');

-- 9. FLASH CARD
INSERT INTO flash_card (id, word, meaning, example, audio_url, image_url, review_count, interval_days, next_review_at, last_review_at, folder_vocabulary_id) VALUES
('00000000-0000-0000-0000-000000000801', 'significant', 'Important or large enough to have an effect.', 'Online education has had a significant impact on modern learning.', NULL, NULL, 3, 5, TIMESTAMP '2026-11-26 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000701'),
('00000000-0000-0000-0000-000000000802', 'comprehension', 'The ability to understand something.', 'Reading comprehension is essential for academic success.', NULL, NULL, 2, 3, TIMESTAMP '2026-11-24 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000701'),
('00000000-0000-0000-0000-000000000803', 'contribute', 'To help cause or achieve something.', 'Regular practice contributes to better language skills.', NULL, NULL, 4, 7, TIMESTAMP '2026-11-28 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000701'),
('00000000-0000-0000-0000-000000000804', 'maintain', 'To continue to have or keep something at the same level.', 'Students need to maintain their motivation throughout the course.', NULL, NULL, 1, 2, TIMESTAMP '2026-11-23 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000701'),
('00000000-0000-0000-0000-000000000805', 'figure out', 'To understand or find the answer to something.', 'I finally figured out how to use the new learning platform.', NULL, NULL, 2, 3, TIMESTAMP '2026-11-24 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000702'),
('00000000-0000-0000-0000-000000000806', 'look forward to', 'To feel excited about something that will happen.', 'I look forward to improving my English this semester.', NULL, NULL, 3, 5, TIMESTAMP '2026-11-26 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000702'),
('00000000-0000-0000-0000-000000000807', 'deal with', 'To take action to manage a problem or situation.', 'Employees must learn how to deal with difficult customers.', NULL, NULL, 1, 2, TIMESTAMP '2026-11-23 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000702'),
('00000000-0000-0000-0000-000000000808', 'reliable', 'Able to be trusted or depended on.', 'Students need a reliable internet connection for online classes.', NULL, NULL, 2, 4, TIMESTAMP '2026-11-25 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000702'),
('00000000-0000-0000-0000-000000000809', 'artificial intelligence', 'Technology that enables machines to perform tasks requiring human-like intelligence.', 'Artificial intelligence is transforming the way businesses operate.', NULL, NULL, 4, 7, TIMESTAMP '2026-11-28 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000703'),
('00000000-0000-0000-0000-000000000810', 'algorithm', 'A set of instructions used to solve a problem or complete a task.', 'The recommendation algorithm suggests videos based on user preferences.', NULL, NULL, 3, 5, TIMESTAMP '2026-11-26 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000703'),
('00000000-0000-0000-0000-000000000811', 'automation', 'The use of technology to perform tasks with minimal human involvement.', 'Automation helps companies reduce repetitive administrative work.', NULL, NULL, 2, 3, TIMESTAMP '2026-11-24 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000703'),
('00000000-0000-0000-0000-000000000812', 'privacy', 'The right to keep personal information and activities protected.', 'Data privacy is an important concern when using AI applications.', NULL, NULL, 5, 10, TIMESTAMP '2026-12-01 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000703'),
('00000000-0000-0000-0000-000000000813', 'negotiate', 'To discuss something in order to reach an agreement.', 'The two companies will negotiate a new business contract.', NULL, NULL, 3, 5, TIMESTAMP '2026-11-26 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000704'),
('00000000-0000-0000-0000-000000000814', 'revenue', 'The total income generated by a business before expenses are deducted.', 'The company reported a significant increase in annual revenue.', NULL, NULL, 4, 7, TIMESTAMP '2026-11-28 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000704'),
('00000000-0000-0000-0000-000000000815', 'agenda', 'A list of topics to be discussed during a meeting.', 'Please review the meeting agenda before tomorrow morning.', NULL, NULL, 2, 3, TIMESTAMP '2026-11-24 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000704'),
('00000000-0000-0000-0000-000000000816', 'deadline', 'The latest time or date by which something must be completed.', 'All team members must submit their reports before the deadline.', NULL, NULL, 3, 5, TIMESTAMP '2026-11-26 09:00:00', TIMESTAMP '2026-11-21 09:00:00', '00000000-0000-0000-0000-000000000704');