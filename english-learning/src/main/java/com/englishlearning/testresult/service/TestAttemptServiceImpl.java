package com.englishlearning.testresult.service;

import com.englishlearning.account.dto.response.AccountResponse;
import com.englishlearning.account.entity.Account;
import com.englishlearning.account.repository.AccountRepository;
import com.englishlearning.common.enums.AccessLevel;
import com.englishlearning.common.enums.AccountStatus;
import com.englishlearning.common.enums.TestResultStatus;
import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.question.entity.Question;
import com.englishlearning.question.repository.QuestionRepository;
import com.englishlearning.test.entity.Test;
import com.englishlearning.test.repository.TestRepository;
import com.englishlearning.testcontent.entity.TestContent;
import com.englishlearning.testcontent.repository.TestContentRepository;
import com.englishlearning.testresult.dto.request.SubmitTestRequest;
import com.englishlearning.testresult.dto.response.TestAttemptResponse;
import com.englishlearning.testresult.dto.response.TestResultResponse;
import com.englishlearning.testresult.entity.TestResult;
import com.englishlearning.testresult.grading.GradingResult;
import com.englishlearning.testresult.grading.GradingService;
import com.englishlearning.testresult.grading.GradingServiceImpl;
import com.englishlearning.testresult.mapper.TestResultMapper;
import com.englishlearning.testresult.repository.TestResultRepository;
import com.englishlearning.useranswer.dto.request.SubmitAnswerRequest;
import com.englishlearning.useranswer.dto.response.UserAnswerResponse;
import com.englishlearning.useranswer.entity.UserAnswer;
import com.englishlearning.useranswer.mapper.UserAnswerMapper;
import com.englishlearning.useranswer.repository.UserAnswerRepository;
import org.springframework.cglib.core.Local;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TestAttemptServiceImpl implements TestAttemptService{

    private final TestResultRepository testResultRepository;
    private final AccountRepository accountRepository;
    private final TestRepository testRepository;
    private final TestContentRepository testContentRepository;
    private final QuestionRepository questionRepository;
    private final TestResultMapper testResultMapper;
    private final UserAnswerMapper userAnswerMapper;
    private final UserAnswerRepository userAnswerRepository;
    private final GradingService gradingService;

    public TestAttemptServiceImpl(
            TestResultRepository testResultRepository,
            AccountRepository accountRepository,
            TestRepository testRepository,
            TestContentRepository testContentRepository,
            QuestionRepository questionRepository,
            TestResultMapper testResultMapper,
            UserAnswerMapper userAnswerMapper,
            UserAnswerRepository userAnswerRepository,
            GradingService gradingService
    ){
        this.testResultRepository = testResultRepository;
        this.accountRepository = accountRepository;
        this.testRepository = testRepository;
        this.testContentRepository = testContentRepository;
        this.questionRepository = questionRepository;
        this.testResultMapper = testResultMapper;
        this.userAnswerMapper = userAnswerMapper;
        this.userAnswerRepository = userAnswerRepository;
        this.gradingService = gradingService;
    }
    @Override
    public boolean existTestById(UUID testId){
        return testResultRepository.existsById(testId);
    }

    @Override
    public boolean accountIsExisteAndActive(UUID accountId){
        return accountRepository.existsById(accountId) && accountRepository.findStatusById(accountId).equals(AccountStatus.ACTIVE);
    }

    @Override
    public boolean accountAccessLevel(UUID accountId, UUID testId){
        if (
                testRepository.findAccessLevelById(testId).equals(AccessLevel.VIP)
                        && accountRepository.findAccessLevelById(accountId).equals(AccessLevel.FREE)
        ){
            return false;
        }else return true;
    }
    @Override
    public boolean isTestEmpty(UUID testid){
        Optional<Test> test = testRepository.findById(testid);
        if (test.isEmpty()) return true;
        List<TestContent> testContents = testContentRepository.findAllByTest(test.get());
        if (testContents.isEmpty()) return true;
        List<UUID> contentIds = testContents.stream()
                .map(TestContent::getUuid)
                .toList();

        long questionCount = questionRepository.countByTestContentIdIn(contentIds);
        return questionCount == 0;
    }

    @Override
    public TestAttemptResponse startTest(UUID testId, UUID accountId){
        Test test = testRepository.findById(testId).orElseThrow(() -> new ResourceNotFoundException("Test with this id is not existed: " + testId));
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));
        if (!accountIsExisteAndActive(accountId)) throw new IllegalStateException("Account is not active: " + accountId);
        if (!accountAccessLevel(accountId, testId)) throw new IllegalStateException("Account with id: " + accountId + "cannot access this test: " + testId);
        if (isTestEmpty(testId)) throw new IllegalStateException("Test has no questions");
        List<TestContent> testContents = testContentRepository.findAllByTest(test);
        List<Question> questions = questionRepository.findAllByTestContentIn(testContents);

        TestResult testResult = new TestResult();
        testResult.setAccount(account);
        testResult.setTest(test);
        testResult.setStatus(TestResultStatus.IN_PROGRESS); // Đổi thành "IN_PROGRESS" nếu status trong TestResult là String
        testResult.setStartedAt(LocalDateTime.now());
        testResult.setTotalQuestions(questions.size());
        testResult.setCorrectAnswers(0);
        testResult.setScore(0.0);
        TestResult savedtestResult = testResultRepository.save(testResult);
        return  testResultMapper.toTestAttemptResponse(savedtestResult,test,questions,Collections.emptyList());
    }

    @Override
    public UserAnswerResponse saveAnswer(UUID resultId, SubmitAnswerRequest request, UUID accountId){
        TestResult testResult = testResultRepository.findById(resultId).orElseThrow(()-> new ResourceNotFoundException("Test Result with this id is not existed: " + resultId));
        Question question = questionRepository.findById(request.getQuestionId()).orElseThrow(()-> new ResourceNotFoundException("Question with this id is not existed: " + request.getQuestionId()));;
        UserAnswer userAnswer = userAnswerRepository
                .findByTestResultIdAndQuestionId(resultId, question.getUuid())
                .orElse(null);
        if (userAnswer != null) {
            userAnswer.setUserAnswer(request.getUserAnswer());
            userAnswer.setCorrect(null);
        } else {
            userAnswer = userAnswerMapper.toUserAnswer(request, question, testResult, false);
        }
        UserAnswer savedUserAnswer = userAnswerRepository.save(userAnswer);
        return userAnswerMapper.toUserAnswerResponse(savedUserAnswer);
    }

    // Xem xét lại sau
    @Override
    @Transactional
    public List<UserAnswerResponse> saveMultipleAnswers(UUID resultId, SubmitTestRequest request, UUID accountId) {
        // 1. Kiểm tra phiên thi tồn tại, đúng chủ sở hữu và đang IN_PROGRESS
        TestResult testResult = testResultRepository.findById(resultId)
                .orElseThrow(() -> new ResourceNotFoundException("Test Result with this id is not existed:   " + resultId));

        if (!testResult.getAccount().getUuid().equals(accountId)) { // Đổi thành .getUuid() nếu Account dùng uuid
            throw new AccessDeniedException("You don't have permission to do in this test");
        }

        if (testResult.getStatus() != TestResultStatus.IN_PROGRESS) { // Đổi thành !"IN_PROGRESS".equals(testResult.getStatus()) nếu status là String
            throw new IllegalStateException("Time for test is over! ");
        }

        // 2. Lấy danh sách câu trả lời từ request và kiểm tra rỗng
        List<SubmitAnswerRequest> answerRequests = (request != null) ? request.getAnswers() : null;
        if (answerRequests == null || answerRequests.isEmpty()) {
            return Collections.emptyList();
        }

        // Gom toàn bộ questionId (dùng Set để loại bỏ trùng lặp nếu client gửi nhầm 2 lần 1 câu)
        Set<UUID> questionIds = answerRequests.stream()
                .map(SubmitAnswerRequest::getQuestionId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        // 3. Tải dữ liệu hàng loạt và đưa vào Map để tra cứu O(1)
        Map<UUID, Question> questionMap = questionRepository.findAllById(questionIds).stream()
                .collect(Collectors.toMap(Question::getUuid, Function.identity())); // Đổi Question::getUuid thành Question::getId nếu khóa chính tên là id

        Map<UUID, UserAnswer> existingAnswerMap = userAnswerRepository.findAllByTestResultId(resultId).stream()
                .collect(Collectors.toMap(
                        ua -> ua.getQuestion().getUuid(), // Đổi thành .getId() nếu Question dùng id
                        Function.identity()
                ));

        // 4. Duyệt danh sách, chấm điểm và cập nhật hoặc tạo mới
        // Dùng Map<UUID, UserAnswer> thay vì List để phòng trường hợp trong 1 request gửi trùng 2 lần cùng 1 questionId
        Map<UUID, UserAnswer> answersToSaveMap = new LinkedHashMap<>();
        UUID expectedTestId = testResult.getTest().getUuid(); // Đổi thành .getId() nếu Test dùng id

        for (SubmitAnswerRequest item : answerRequests) {
            UUID questionId = item.getQuestionId();
            Question question = questionMap.get(questionId);

            if (question == null) {
                throw new ResourceNotFoundException("Question with this id is not existed: " + questionId);
            }

            // Kiểm tra câu hỏi có thực sự thuộc bài thi hiện tại hay không
            if (!question.getTestContent().getTest().getUuid().equals(expectedTestId)) { // Đổi .getUuid() thành .getId() nếu cần
                throw new IllegalArgumentException("Question " + questionId + " doesn't belong to this test");
            }

            UserAnswer userAnswer = existingAnswerMap.get(questionId);
            if (userAnswer != null) {
                // Đã có bản ghi trong DB -> cập nhật đáp án mới
                userAnswer.setUserAnswer(item.getUserAnswer());
                userAnswer.setCorrect(null);
            } else {
                // Chưa có -> tạo mới qua mapper
                userAnswer = userAnswerMapper.toUserAnswer(item, question, testResult, false);
            }

            answersToSaveMap.put(questionId, userAnswer);
        }

        // 5. Lưu hàng loạt 1 lần duy nhất xuống DB và map sang Response
        List<UserAnswer> savedAnswers = userAnswerRepository.saveAll(new ArrayList<>(answersToSaveMap.values()));
        return userAnswerMapper.toUserAnswerResponseList(savedAnswers);
    }

    @Override
    @Transactional
    public TestResultResponse submitTest(UUID resultId, SubmitTestRequest request, UUID accountId){
        TestResult testResult = testResultRepository.findById(resultId).orElseThrow(() -> new ResourceNotFoundException("Test Result with this id is not existed: " + resultId));
        if (!testResult.getAccount().getUuid().equals(accountId))throw new AccessDeniedException("You do not have permission to submit this test attempt");
        if (!testResult.getStatus().equals(TestResultStatus.IN_PROGRESS)) throw new IllegalStateException("This test attempt is already finished and cannot be submitted again");
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime deadLine = testResult.getStartedAt().plusMinutes(testResult.getTest().getDurationMinutes()).plusMinutes(1);
        boolean isExpired = now.isAfter(deadLine);
        if (isExpired) throw new IllegalStateException("This test is expired");
        if (!isExpired && request != null && request.getAnswers() != null && !request.getAnswers().isEmpty()) {
            saveMultipleAnswers(resultId, request, accountId);
        }

        List<TestContent> testContents = testContentRepository.findAllByTestOrderByOrderIndexAsc(testResult.getTest());
        List<Question> questions = questionRepository.findAllByTestContentInOrderByOrderIndexAsc(testContents);
        List<UserAnswer> allUserAnswers = userAnswerRepository.findAllByTestResultId(resultId);

        GradingResult gradingResult = gradingService.gradeTest(testResult, questions, allUserAnswers);

        if (!allUserAnswers.isEmpty()) {
            userAnswerRepository.saveAll(allUserAnswers);
        }

        testResult.setTotalQuestions(gradingResult.getTotalQuestions());
        testResult.setCorrectAnswers(gradingResult.getCorrectAnswers());
        testResult.setScore(gradingResult.getScore());
        testResult.setCompletedAt(now);
        testResult.setStatus(isExpired ? TestResultStatus.EXPIRED : TestResultStatus.COMPLETED);

        TestResult savedTestResult = testResultRepository.save(testResult);

        return testResultMapper.toTestResultResponse(savedTestResult);
    }

    public TestAttemptResponse getTestAttempt(UUID testId, UUID resultId, UUID accountId){
        TestResult testResult = testResultRepository.findById(resultId).orElseThrow(() -> new ResourceNotFoundException("Test Result with this id is not existed: " + resultId));

        if (!testResult.getTest().getUuid().equals(testId)) { // Đổi thành .getId() nếu Test dùng id
            throw new IllegalArgumentException("Test Result " + resultId + " does not belong to Test " + testId);
        }
        if (!testResult.getAccount().getUuid().equals(accountId)) { // Đổi thành .getUuid() nếu Account dùng uuid
            throw new AccessDeniedException("You do not have permission to access this test attempt");
        }
        if (testResult.getStatus() != TestResultStatus.IN_PROGRESS) {
            throw new IllegalStateException("This test attempt is already finished");
        }

        // 5. Lấy toàn bộ nội dung và câu hỏi của đề thi theo đúng thứ tự
        Test test = testResult.getTest();
        List<TestContent> testContents = testContentRepository.findAllByTestOrderByOrderIndexAsc(test);
        List<Question> questions = questionRepository.findAllByTestContentInOrderByOrderIndexAsc(testContents);
        // 6. Lấy các câu trả lời nháp mà người dùng đã lưu trước đó trong phiên này
        List<UserAnswer> savedAnswers = userAnswerRepository.findAllByTestResultId(resultId);
        // 7. Map sang TestAttemptResponse (ẩn correctAnswer, kèm các đáp án nháp đã lưu)
        return testResultMapper.toTestAttemptResponse(testResult, test, questions, savedAnswers);
    }
}
