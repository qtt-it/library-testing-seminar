package com.hoasen.library.application;

import java.time.LocalDate;
import java.util.Map;

/**
 * Application-layer outcome for a borrowing command. It intentionally carries translation keys
 * rather than user-facing copy so the HTTP adapter can honour the caller's language without leaking
 * presentation concerns into the domain.
 */
public record LoanOperation(
    Status status,
    String messageKey,
    Map<String, String> messageArguments,
    Integer addedDays,
    LocalDate dueDate) {

  public enum Status {
    OK,
    BAD_REQUEST,
    NOT_FOUND
  }

  public static LoanOperation ok() {
    return new LoanOperation(Status.OK, null, Map.of(), null, null);
  }

  public static LoanOperation renewed(int addedDays, LocalDate dueDate) {
    return new LoanOperation(Status.OK, null, Map.of(), addedDays, dueDate);
  }

  public static LoanOperation refused(Status status, String messageKey) {
    return new LoanOperation(status, messageKey, Map.of(), null, null);
  }

  public static LoanOperation refused(
      Status status, String messageKey, Map<String, String> messageArguments) {
    return new LoanOperation(status, messageKey, Map.copyOf(messageArguments), null, null);
  }
}
