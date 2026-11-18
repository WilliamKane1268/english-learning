package com.englishlearning.testresult.grading;

import com.englishlearning.question.entity.Question;

public interface QuestionGrader {
    boolean grade(Question question, String userAnswer);
}
