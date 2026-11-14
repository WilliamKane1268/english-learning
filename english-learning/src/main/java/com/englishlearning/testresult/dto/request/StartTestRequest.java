package com.englishlearning.testresult.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public class StartTestRequest {
    @NotNull
    private UUID id;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }
}
