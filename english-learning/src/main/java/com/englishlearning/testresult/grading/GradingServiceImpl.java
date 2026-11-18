package com.englishlearning.testresult.grading;

import com.englishlearning.common.enums.TestResultStatus;
import com.englishlearning.question.entity.Question;
import com.englishlearning.testresult.entity.TestResult;
import com.englishlearning.useranswer.entity.UserAnswer;
import lombok.Builder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class GradingServiceImpl implements GradingService {

    private final QuestionGrader questionGrader;

    public GradingServiceImpl(QuestionGrader questionGrader) {
        this.questionGrader = questionGrader;
    }

    // Xem lại
    @Override
    public GradingResult gradeTest(TestResult testResult, List<Question> questions, List<UserAnswer> userAnswers) {
        if (testResult == null) {
            throw new IllegalArgumentException("TestResult must not be null");
        }

        // 10. Không cho phép chấm điểm lại một bài thi đã hoàn thành
        if (testResult.getStatus() == TestResultStatus.COMPLETED) { // Nếu status là String thì dùng "COMPLETED".equals(testResult.getStatus())
            throw new IllegalStateException("Cannot re-grade a test that is already completed");
        }

        if (questions == null || questions.isEmpty()) {
            return GradingResult.builder()
                    .totalQuestions(0)
                    .correctAnswers(0)
                    .score(0.0)
                    .questionResults(Collections.emptyMap())
                    .build();
        }

        // Đưa danh sách UserAnswer vào Map<questionId, UserAnswer> để tra cứu O(1)
        Map<UUID, UserAnswer> userAnswerMap = (userAnswers == null)
                ? Collections.emptyMap()
                : userAnswers.stream()
                .filter(ua -> ua.getQuestion() != null)
                .collect(Collectors.toMap(
                        ua -> ua.getQuestion().getUuid(), // Đổi thành .getId() nếu Question dùng id
                        Function.identity(),
                        (existing, replacement) -> replacement
                ));

        int totalQuestions = questions.size();
        int correctAnswers = 0;
        Map<UUID, Boolean> questionResults = new HashMap<>();

        // Duyệt qua toàn bộ câu hỏi của đề thi (câu bỏ trống tự động tính là false)
        for (Question question : questions) {
            UUID questionId = question.getUuid(); // Đổi thành .getId() nếu Question dùng id
            UserAnswer userAnswer = userAnswerMap.get(questionId);
            String answerText = (userAnswer != null) ? userAnswer.getUserAnswer() : null;

            boolean isCorrect = questionGrader.grade(question, answerText);

            if (isCorrect) {
                correctAnswers++;
            }

            // Cập nhật lại kết quả đúng/sai trực tiếp vào entity UserAnswer nếu có bản ghi
            if (userAnswer != null) {
                userAnswer.setCorrect(isCorrect); // Đổi thành setIsCorrect(isCorrect) nếu setter tên vậy
            }

            questionResults.put(questionId, isCorrect);
        }

        // 7 & 8. Tính điểm theo công thức và làm tròn đến 2 chữ số thập phân
        double rawScore = (correctAnswers * 10.0) / totalQuestions;
        double roundedScore = BigDecimal.valueOf(rawScore)
                .setScale(2, RoundingMode.HALF_UP)
                .doubleValue();

        return GradingResult.builder()
                .totalQuestions(totalQuestions)
                .correctAnswers(correctAnswers)
                .score(roundedScore)
                .questionResults(questionResults)
                .build();
    }
}