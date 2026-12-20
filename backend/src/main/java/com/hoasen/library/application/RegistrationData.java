package com.hoasen.library.application;

/** Validated account information supplied to the registration use case. */
public record RegistrationData(String fullName, String username, String email, String password) {}
