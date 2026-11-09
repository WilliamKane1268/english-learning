package com.englishlearning.questionoption.dto.request;

public class QuestionOptionCreateRequest {
    private String optionContent;
    private Integer orderIndex;

    public String getOptionContent() {
        return optionContent;
    }

    public void setOptionContent(String optionContent) {
        this.optionContent = optionContent;
    }

    public Integer getOrderIndex() {
        return orderIndex;
    }

    public void setOrderIndex(Integer orderIndex) {
        this.orderIndex = orderIndex;
    }
}
