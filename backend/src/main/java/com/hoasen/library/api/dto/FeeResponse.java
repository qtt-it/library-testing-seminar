package com.hoasen.library.api.dto;

public record FeeResponse(int daysLate, String memberType, double fee) {
}
