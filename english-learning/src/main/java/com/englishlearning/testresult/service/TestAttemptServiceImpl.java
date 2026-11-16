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
import com.englishlearning.testresult.entity.TestResult;
import com.englishlearning.testresult.repository.TestResultRepository;
import com.englishlearning.useranswer.dto.request.SubmitAnswerRequest;
import com.englishlearning.useranswer.dto.response.UserAnswerResponse;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public class TestAttemptServiceImpl implements TestAttemptService{

    private final TestResultRepository testResultRepository;
    private final AccountRepository accountRepository;
    private final TestRepository testRepository;
    private final TestContentRepository testContentRepository;
    private final QuestionRepository questionRepository;

    public TestAttemptServiceImpl(
            TestResultRepository testResultRepository,
            AccountRepository accountRepository,
            TestRepository testRepository,
            TestContentRepository testContentRepository,
            QuestionRepository questionRepository
    ){
        this.testResultRepository = testResultRepository;
        this.accountRepository = accountRepository;
        this.testRepository = testRepository;
        this.testContentRepository = testContentRepository;
        this.questionRepository = questionRepository;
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
        testResult.setScore(null);
        testResult.setCorrectAnswers(0);
        testResult.setTotalQuestions(questions.size());
        testResult.setStatus(TestResultStatus.IN_PROGRESS);
        testResult.setStartedAt(LocalDateTime.now());
        testResult = testResultRepository.save(testResult);



    }
    @Override
    public UserAnswerResponse saveAnswer(UUID resultId, SubmitAnswerRequest request, UUID accountId);
    @Override
    public List<UserAnswerResponse> saveMutipleAnswers(UUID resultId, SubmitTestRequest request, UUID accountId);
}
