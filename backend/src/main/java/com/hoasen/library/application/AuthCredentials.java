package com.hoasen.library.application;

/** Input to the authentication use case. */
public record AuthCredentials(String identifier, String password) {}
