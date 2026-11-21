package com.englishlearning.vocabulary.mapper;

import com.englishlearning.vocabulary.dto.request.FlashCardCreateRequest;
import com.englishlearning.vocabulary.dto.request.FlashCardUpdateRequest;
import com.englishlearning.vocabulary.dto.response.FlashCardResponse;
import com.englishlearning.vocabulary.dto.response.FlashCardReviewResponse;
import com.englishlearning.vocabulary.entity.FlashCard;
import org.springframework.stereotype.Component;

@Component
public class FlashCardMapper {
    public FlashCardResponse toFlashCardResponse(FlashCard flashCard){
        if(flashCard == null) return null;
        FlashCardResponse response = new FlashCardResponse();
        response.setId(flashCard.getId());
        response.setExample(flashCard.getExample());
        response.setAudioUrl(flashCard.getAudioUrl());
        response.setImageUrl(flashCard.getImageUrl());
        response.setMeaning(flashCard.getMeaning());
        response.setWord(flashCard.getWord());
        response.setReviewCount(flashCard.getReviewCount());
        response.setIntervalDays(flashCard.getIntervalDays());
        response.setNextReviewAt(flashCard.getNextReviewAt());
        response.setLastReviewAt(flashCard.getLastReviewAt());
        return response;
    }
    public FlashCardReviewResponse toFlashCardReviewResponse(FlashCard flashCard){
        if(flashCard == null) return null;
        FlashCardReviewResponse response = new FlashCardReviewResponse();
        response.setId(flashCard.getId());
        response.setWord(flashCard.getWord());
        response.setMeaning(flashCard.getMeaning());
        response.setExample(flashCard.getExample());
        response.setAudioUrl(flashCard.getAudioUrl());
        response.setImageUrl(flashCard.getImageUrl());
        response.setReviewCount(flashCard.getReviewCount());
        response.setIntervalDays(flashCard.getIntervalDays());
        response.setLastReviewAt(flashCard.getLastReviewAt());
        response.setNextReviewAt(flashCard.getNextReviewAt());
        return  response;
    }
    public FlashCard toFlashcard(FlashCardCreateRequest request){
        if(request == null) return null;
        FlashCard response = new FlashCard();
        response.setWord(request.getWord());
        response.setMeaning(request.getMeaning());
        response.setExample(request.getExample());
        response.setAudioUrl(request.getAudioUrl());
        response.setImageUrl(request.getImageUrl());
        return response;
    }
    public FlashCard updateFlashCard(FlashCard flashCard, FlashCardUpdateRequest request){
        flashCard.setWord(request.getWord());
        flashCard.setMeaning(request.getMeaning());
        flashCard.setExample(request.getExample());
        flashCard.setAudioUrl(request.getAudioUrl());
        flashCard.setImageUrl(request.getImageUrl());
        return flashCard;
    }
}
