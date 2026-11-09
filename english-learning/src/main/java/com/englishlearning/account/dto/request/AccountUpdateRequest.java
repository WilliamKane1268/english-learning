package com.englishlearning.account.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AccountUpdateRequest {
    @NotBlank(message = "Name cannot be blank")
    @Size(max = 20, message = "Name must not exceed 20 characters")
    private String name;

    @NotBlank(message = "Eamil can not be blank")
    @Email(message = "Invalid email format")
    private String email;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
