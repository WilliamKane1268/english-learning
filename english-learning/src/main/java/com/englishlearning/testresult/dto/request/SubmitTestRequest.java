package com.englishlearning.testresult.dto.request;

import com.englishlearning.useranswer.dto.request.SubmitAnswerRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class SubmitTestRequest {
    //Chứa danh sách toàn bộ câu trả lời của user gửi lên khi bấm nút "Nộp bài".
    @NotNull(message = "Danh sách câu trả lời không được để trống")
    @Valid // Quan trọng: kích hoạt validate cho từng phần tử SubmitAnswerRequest bên trong list
    private List<SubmitAnswerRequest> answers;

    public List<SubmitAnswerRequest> getAnswers() {
        return answers;
    }

    public void setAnswers(List<SubmitAnswerRequest> answers) {
        this.answers = answers;
    }
}
