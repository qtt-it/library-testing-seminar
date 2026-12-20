package com.hoasen.library.api.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
    @NotBlank(message = "api.validation.identifier") @JsonAlias("memberId") String identifier,
    @NotBlank(message = "api.validation.required") String password) {}
