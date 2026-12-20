package com.hoasen.library.api.dto;

import com.hoasen.library.application.BookDetails;
import java.util.List;

/** Detail DTO deliberately shows which text comes from the external catalogue source. */
public record BookDetailResponse(
    BookResponse book,
    String description,
    List<String> subjects,
    String sourceUrl,
    boolean metadataAvailable) {

  public static BookDetailResponse of(BookDetails details) {
    return new BookDetailResponse(
        BookResponse.of(details.book()),
        details.metadata().description(),
        details.metadata().subjects(),
        details.metadata().sourceUrl(),
        details.metadata().isAvailable());
  }
}
