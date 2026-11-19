package com.englishlearning.testresult.service;

import com.englishlearning.common.enums.TestResultStatus;
import com.englishlearning.common.exception.ResourceNotFoundException;
import com.englishlearning.question.entity.Question;
import com.englishlearning.question.repository.QuestionRepository;
import com.englishlearning.test.entity.Test;
import com.englishlearning.test.repository.TestRepository;
import com.englishlearning.testcontent.entity.TestContent;
import com.englishlearning.testcontent.repository.TestContentRepository;
import com.englishlearning.testresult.dto.response.QuestionResultDetailResponse;
import com.englishlearning.testresult.dto.response.TestResultDetailResponse;
import com.englishlearning.testresult.dto.response.TestResultResponse;
import com.englishlearning.testresult.entity.TestResult;
import com.englishlearning.testresult.mapper.TestResultMapper;
import com.englishlearning.testresult.repository.TestResultRepository;
import com.englishlearning.useranswer.entity.UserAnswer;
import com.englishlearning.useranswer.repository.UserAnswerRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class TestResultServiceImpl implements  TestResultService{

    private final TestResultRepository testResultRepository;
    private final TestResultMapper testResultMapper;
    private final TestContentRepository testContentRepository;
    private final QuestionRepository questionRepository;
    private final UserAnswerRepository userAnswerRepository;
    private final TestRepository testRepository;

    public TestResultServiceImpl(TestResultRepository testResultRepository,
                                 TestResultMapper testResultMapper,
                                 TestContentRepository testContentRepository,
                                 QuestionRepository questionRepository,
                                 UserAnswerRepository userAnswerRepository, TestRepository testRepository){
        this.testResultRepository = testResultRepository;
        this.testResultMapper = testResultMapper;
        this.testContentRepository = testContentRepository;
        this.questionRepository = questionRepository;
        this.userAnswerRepository = userAnswerRepository;
        this.testRepository = testRepository;
    }

    @Override
    public TestResultResponse getTestResultSummary(UUID testId, UUID resultId, UUID accountId){
        TestResult testResult = testResultRepository.findById(resultId).orElseThrow(()-> new ResourceNotFoundException("Test result with this result is not existed: " + resultId));
        if (!testResult.getTest().getUuid().equals(testId)) throw new IllegalStateException("This result id doesnt fit with testId");
        if (!testResult.getAccount().getUuid().equals(accountId)) throw new IllegalStateException("This result id doesnt fit with accountId");
        return testResultMapper.toTestResultResponse(testResult);

   }

    @Override
    public TestResultDetailResponse getTestResultDetailResponse(UUID testId, UUID resultId, UUID accountId){
        TestResult testResult = testResultRepository.findById(resultId).orElseThrow(()-> new ResourceNotFoundException("Test result with this result is not existed: " + resultId));
        if (!testResult.getTest().getUuid().equals(testId)) throw new IllegalStateException("This result id doesnt fit with testId");
        if (!testResult.getAccount().getUuid().equals(accountId)) throw new IllegalStateException("This result id doesnt fit with accountId");
        if (testResult.getStatus().equals(TestResultStatus.IN_PROGRESS)) throw new IllegalStateException("This result id is in progress");
        List<TestContent> testContents = testContentRepository.findAllByTest(testResult.getTest());
        List<Question> questions = questionRepository.findAllByTestContentInOrderByOrderIndexAsc(testContents);
        // 6. Lấy toàn bộ câu trả lời của phiên thi và đưa vào Map<questionId, UserAnswer> để tra cứu O(1)
        Map<UUID, UserAnswer> userAnswerMap = userAnswerRepository.findAllByTestResultId(resultId).stream()
                .collect(Collectors.toMap(
                        ua -> ua.getQuestion().getUuid(),
                        Function.identity(),
                        (existing, replacement) -> replacement
                ));

        // 7. Duyệt theo danh sách câu hỏi gốc của đề thi (câu bỏ trống vẫn hiển thị với userAnswer = null)
        List<QuestionResultDetailResponse> questionDetails = questions.stream()
                .map(question -> {
                    UserAnswer userAnswer = userAnswerMap.get(question.getUuid());
                    return testResultMapper.toQuestionResultDetailResponse(question, userAnswer);
                })
                .collect(Collectors.toList());
        // 8. Map tổng thể sang TestResultDetailResponse và trả về
        return testResultMapper.toTestResultDetailResponse(testResult, questionDetails);
    }
    @Override
    public Page<TestResultResponse> getMyTestResults(
            UUID accountId,
            UUID testId,
            LocalDateTime fromDate,
            LocalDateTime toDate,
            Pageable pageable
    ) {
        Page<TestResult> testResults =
                testResultRepository
                        .findByAccountIdAndTestIdAndCompletedAtBeforeAndStartedAtAfter(
                                accountId, testId, toDate, fromDate, pageable
                        );

        return testResults.map(
                testResult -> testResultMapper.toTestResultResponse(testResult)
        );
    }
    @Override
    public TestResultDetailResponse getMyTestResultById(UUID resultId, UUID accountId){
        TestResult testResult = testResultRepository.findById(resultId).orElseThrow(() -> new ResourceNotFoundException("Result test with this id is not existed: " + resultId));
        return getTestResultDetailResponse(testResult.getTest().getUuid(), resultId, accountId);
    }
    @Override
    public Page<TestResultResponse> getTestResultsForAdmin(UUID testId, Pageable pageable){
        Test test = testRepository.findById(testId).orElseThrow(()-> new ResourceNotFoundException("Test with this id is not existed: " + testId));
        return testResultRepository.findAllByTestUuid(testId, pageable).map(testResultMapper::toTestResultResponse);
    }
}
