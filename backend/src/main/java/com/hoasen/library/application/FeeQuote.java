package com.hoasen.library.application;

/** Value returned by the late-fee query use case. */
public record FeeQuote(int daysLate, String memberType, double amount) {}
