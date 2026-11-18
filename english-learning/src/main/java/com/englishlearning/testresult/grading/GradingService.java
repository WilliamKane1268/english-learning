package com.englishlearning.testresult.grading;

import com.englishlearning.question.entity.Question;
import com.englishlearning.testresult.entity.TestResult;
import com.englishlearning.useranswer.entity.UserAnswer;

import java.util.List;

public interface GradingService {
    GradingResult gradeTest(TestResult testResult, List<Question> questions, List<UserAnswer> userAnswers);
}
