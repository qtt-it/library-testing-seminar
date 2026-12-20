package com.hoasen.library.api.dto;

import java.util.Map;

/** A stable error envelope for frontend field validation and API contracts. */
public record ApiError(String code, String message, Map<String, String> fields) {}
