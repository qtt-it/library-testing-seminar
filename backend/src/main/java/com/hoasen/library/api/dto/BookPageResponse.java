package com.hoasen.library.api.dto;

import java.util.List;

/** Stable page envelope so the catalogue never has to download all titles. */
public record BookPageResponse(
    List<BookResponse> items,
    int page,
    int size,
    long totalElements,
    int totalPages,
    boolean first,
    boolean last) {}
