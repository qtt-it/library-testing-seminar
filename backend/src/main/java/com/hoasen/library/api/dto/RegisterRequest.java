package com.hoasen.library.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank(message = "api.validation.required")
        @Size(min = 2, max = 100, message = "api.validation.fullName")
        String fullName,
    @NotBlank(message = "api.validation.required")
        @Pattern(regexp = "[A-Za-z][A-Za-z0-9._-]{2,29}", message = "api.validation.username")
        String username,
    @NotBlank(message = "api.validation.required")
        @Email(message = "api.validation.email")
        @Size(max = 254, message = "api.validation.email")
        String email,
    @NotBlank(message = "api.validation.required")
        @Size(min = 8, max = 64, message = "api.validation.password")
        String password) {}
