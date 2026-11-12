package com.englishlearning.question.mapper;

import org.springframework.stereotype.Component;
import com.englishlearning.question.dto.request.QuestionCreateRequest;
import com.englishlearning.question.dto.request.QuestionUpdateRequest;
import com.englishlearning.question.dto.response.QuestionResponseWithAnswer;
import com.englishlearning.question.dto.response.QuestionResponseWithoutAnswer;
import com.englishlearning.question.entity.Question;

@Component
public class QuestionMapper {
    public Question toEntity(QuestionCreateRequest request) {
        Question question = new Question();

        question.setQuestionContent(request.getQuestionContent());
        question.setCorrectAnswer(request.getCorrectAnswer());
        question.setOrderIndex(request.getOrderIndex());

        return question;
    }

    public QuestionResponseWithAnswer toResponseWithAnswer(Question question) {
        QuestionResponseWithAnswer response = new QuestionResponseWithAnswer();

        response.setId(question.getUuid());
        response.setQuestionContent(question.getQuestionContent());
        response.setCorrectAnswer(question.getCorrectAnswer());
        response.setOrderIndex(question.getOrderIndex());

        return response;
    }

    public QuestionResponseWithoutAnswer toResponseWithoutAnswer(Question question) {
        QuestionResponseWithoutAnswer response = new QuestionResponseWithoutAnswer();

        response.setId(question.getUuid());
        response.setQuestionContent(question.getQuestionContent());
        response.setOrderIndex(question.getOrderIndex());

        return response;
    }

    public Question updateEntity(Question question, QuestionUpdateRequest request){
        question.setCorrectAnswer(request.getCorrectAnswer());
        question.setOrderIndex(request.getOrderIndex());
        question.setQuestionContent(request.getQuestionContent());
        return question;
    }

}
