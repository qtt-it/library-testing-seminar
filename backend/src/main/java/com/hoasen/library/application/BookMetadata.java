package com.hoasen.library.application;

import java.util.List;

/** Metadata whose authority is an external catalogue, separate from local stock values. */
public record BookMetadata(String description, List<String> subjects, String sourceUrl) {

  public BookMetadata {
    subjects = subjects == null ? List.of() : List.copyOf(subjects);
  }

  public static BookMetadata unavailable() {
    return new BookMetadata(null, List.of(), null);
  }

  public boolean isAvailable() {
    return description != null || !subjects.isEmpty() || sourceUrl != null;
  }
}
