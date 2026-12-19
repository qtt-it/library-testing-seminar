package com.hoasen.library.api.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank String memberId,
        @NotBlank String password) {
}
