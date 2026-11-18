package com.englishlearning.testresult.grading;

import com.englishlearning.question.entity.Question;
import org.springframework.stereotype.Component;

@Component
public class QuestionGraderImpl implements  QuestionGrader{
    @Override
    public boolean grade(Question question, String userAnswer){
        if (question == null || question.getCorrectAnswer() == null) {
            return false;
        }
        if (userAnswer == null || userAnswer.isBlank()) {
            return false;
        }
        return userAnswer.trim().equalsIgnoreCase(question.getCorrectAnswer());
    }
}
