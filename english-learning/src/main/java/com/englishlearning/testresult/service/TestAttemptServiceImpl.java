package com.englishlearning.testresult.service;

import com.englishlearning.account.entity.Account;
import com.englishlearning.account.repository.AccountRepository;
import com.englishlearning.common.enums.AccessLevel;
import com.englishlearning.common.enums.AccountStatus;
import com.englishlearning.common.enums.SubscriptionPlan;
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
import com.englishlearning.testresult.mapper.TestResultMapper;
import com.englishlearning.testresult.repository.TestResultRepository;
import com.englishlearning.useranswer.dto.request.SubmitAnswerRequest;
import com.englishlearning.useranswer.dto.response.UserAnswerResponse;
import com.englishlearning.useranswer.entity.UserAnswer;
import com.englishlearning.useranswer.mapper.UserAnswerMapper;
import com.englishlearning.useranswer.repository.UserAnswerRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TestAttemptServiceImpl implements TestAttemptService {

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
    ) {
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
    public boolean existTestById(UUID testId) {
        return testRepository.existsById(testId);
    }

    @Override
    public boolean accountIsExisteAndActive(UUID accountId) {
        return accountRepository.findById(accountId)
                .map(acc -> acc.getStatus() == AccountStatus.ACTIVE)
                .orElse(false);
    }

    @Override
    public boolean accountAccessLevel(UUID accountId, UUID testId) {
        Test test = testRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException("Test with this id is not existed: " + testId));
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));

        if (test.getAccessLevel() == AccessLevel.VIP && account.getSubscriptionPlan() != SubscriptionPlan.VIP) {
            return false;
        }
        return true;
    }

    @Override
    public boolean isTestEmpty(UUID testId) {
        Optional<Test> test = testRepository.findById(testId);
        if (test.isEmpty()) return true;
        List<TestContent> testContents = testContentRepository.findAllByTest(test.get());
        if (testContents.isEmpty()) return true;
        List<UUID> contentIds = testContents.stream()
                .map(TestContent::getUuid)
                .toList();

        long questionCount = questionRepository.countByTestContentUuidIn(contentIds);
        return questionCount == 0;
    }

    @Override
    @Transactional
    public TestAttemptResponse startTest(UUID testId, UUID accountId) {
        Test test = testRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException("Test with this id is not existed: " + testId));
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account with this id is not existed: " + accountId));

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new IllegalStateException("Account is not active: " + accountId);
        }
        if (test.getAccessLevel() == AccessLevel.VIP && account.getSubscriptionPlan() != SubscriptionPlan.VIP) {
            throw new AccessDeniedException("Account with id: " + accountId + " cannot access VIP test: " + testId);
        }

        List<TestContent> testContents = testContentRepository.findAllByTestOrderByOrderIndexAsc(test);
        List<Question> questions = questionRepository.findAllByTestContentInOrderByOrderIndexAsc(testContents);
        if (questions.isEmpty()) {
            throw new IllegalStateException("Test has no questions");
        }

        TestResult testResult = new TestResult();
        testResult.setAccount(account);
        testResult.setTest(test);
        testResult.setStatus(TestResultStatus.IN_PROGRESS);
        testResult.setStartedAt(LocalDateTime.now());
        testResult.setTotalQuestions(questions.size());
        testResult.setCorrectAnswers(0);
        testResult.setScore(0.0);

        TestResult savedTestResult = testResultRepository.save(testResult);
        return testResultMapper.toTestAttemptResponse(savedTestResult, test, questions, Collections.emptyList());
    }

    @Override
    @Transactional
    public UserAnswerResponse saveAnswer(UUID resultId, SubmitAnswerRequest request, UUID accountId) {
        TestResult testResult = testResultRepository.findById(resultId)
                .orElseThrow(() -> new ResourceNotFoundException("Test Result with this id is not existed: " + resultId));
        if (!testResult.getAccount().getUuid().equals(accountId)) {
            throw new AccessDeniedException("You don't have permission to do this test");
        }
        if (testResult.getStatus() != TestResultStatus.IN_PROGRESS) {
            throw new IllegalStateException("This test attempt is already finished");
        }

        Question question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new ResourceNotFoundException("Question with this id is not existed: " + request.getQuestionId()));

        UserAnswer userAnswer = userAnswerRepository
                .findByTestResult_IdAndQuestion_Uuid(resultId, question.getUuid())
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

    @Override
    @Transactional
    public List<UserAnswerResponse> saveMultipleAnswers(UUID resultId, SubmitTestRequest request, UUID accountId) {
        TestResult testResult = testResultRepository.findById(resultId)
                .orElseThrow(() -> new ResourceNotFoundException("Test Result with this id is not existed: " + resultId));

        if (!testResult.getAccount().getUuid().equals(accountId)) {
            throw new AccessDeniedException("You don't have permission to do in this test");
        }

        if (testResult.getStatus() != TestResultStatus.IN_PROGRESS) {
            throw new IllegalStateException("Time for test is over!");
        }

        List<SubmitAnswerRequest> answerRequests = (request != null) ? request.getAnswers() : null;
        if (answerRequests == null || answerRequests.isEmpty()) {
            return Collections.emptyList();
        }

        Set<UUID> questionIds = answerRequests.stream()
                .map(SubmitAnswerRequest::getQuestionId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<UUID, Question> questionMap = questionRepository.findAllById(questionIds).stream()
                .collect(Collectors.toMap(Question::getUuid, Function.identity()));

        Map<UUID, UserAnswer> existingAnswerMap = userAnswerRepository.findAllByTestResultId(resultId).stream()
                .collect(Collectors.toMap(
                        ua -> ua.getQuestion().getUuid(),
                        Function.identity()
                ));

        Map<UUID, UserAnswer> answersToSaveMap = new LinkedHashMap<>();
        UUID expectedTestId = testResult.getTest().getUuid();

        for (SubmitAnswerRequest item : answerRequests) {
            UUID questionId = item.getQuestionId();
            Question question = questionMap.get(questionId);

            if (question == null) {
                throw new ResourceNotFoundException("Question with this id is not existed: " + questionId);
            }

            if (!question.getTestContent().getTest().getUuid().equals(expectedTestId)) {
                throw new IllegalArgumentException("Question " + questionId + " doesn't belong to this test");
            }

            UserAnswer userAnswer = existingAnswerMap.get(questionId);
            if (userAnswer != null) {
                userAnswer.setUserAnswer(item.getUserAnswer());
                userAnswer.setCorrect(null);
            } else {
                userAnswer = userAnswerMapper.toUserAnswer(item, question, testResult, false);
            }

            answersToSaveMap.put(questionId, userAnswer);
        }

        List<UserAnswer> savedAnswers = userAnswerRepository.saveAll(new ArrayList<>(answersToSaveMap.values()));
        return userAnswerMapper.toUserAnswerResponseList(savedAnswers);
    }

    @Override
    @Transactional
    public TestResultResponse submitTest(UUID resultId, SubmitTestRequest request, UUID accountId) {
        TestResult testResult = testResultRepository.findById(resultId)
                .orElseThrow(() -> new ResourceNotFoundException("Test Result with this id is not existed: " + resultId));

        if (!testResult.getAccount().getUuid().equals(accountId)) {
            throw new AccessDeniedException("You do not have permission to submit this test attempt");
        }
        if (testResult.getStatus() != TestResultStatus.IN_PROGRESS) {
            throw new IllegalStateException("This test attempt is already finished and cannot be submitted again");
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime deadLine = testResult.getStartedAt()
                .plusMinutes(testResult.getTest().getDurationMinutes())
                .plusMinutes(1);
        boolean isExpired = now.isAfter(deadLine);

        // Chỉ lưu thêm đáp án từ request nếu chưa quá hạn; nếu đã quá hạn thì vẫn chấm các đáp án đã lưu nháp trước đó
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

    @Override
    @Transactional(readOnly = true)
    public TestAttemptResponse getTestAttempt(UUID testId, UUID resultId, UUID accountId) {
        TestResult testResult = testResultRepository.findById(resultId)
                .orElseThrow(() -> new ResourceNotFoundException("Test Result with this id is not existed: " + resultId));

        if (!testResult.getTest().getUuid().equals(testId)) {
            throw new IllegalArgumentException("Test Result " + resultId + " does not belong to Test " + testId);
        }
        if (!testResult.getAccount().getUuid().equals(accountId)) {
            throw new AccessDeniedException("You do not have permission to access this test attempt");
        }
        if (testResult.getStatus() != TestResultStatus.IN_PROGRESS) {
            throw new IllegalStateException("This test attempt is already finished");
        }

        Test test = testResult.getTest();
        List<TestContent> testContents = testContentRepository.findAllByTestOrderByOrderIndexAsc(test);
        List<Question> questions = questionRepository.findAllByTestContentInOrderByOrderIndexAsc(testContents);
        List<UserAnswer> savedAnswers = userAnswerRepository.findAllByTestResultId(resultId);

        return testResultMapper.toTestAttemptResponse(testResult, test, questions, savedAnswers);
    }
}