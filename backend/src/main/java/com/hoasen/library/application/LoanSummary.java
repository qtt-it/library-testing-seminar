package com.hoasen.library.application;

import java.time.LocalDate;

/** A read model returned by the loan use case, independent of HTTP DTOs. */
public record LoanSummary(
    String loanId,
    String bookId,
    String bookTitle,
    String memberId,
    LocalDate borrowDate,
    LocalDate dueDate,
    int renewCount,
    String status,
    int daysLate,
    double estimatedLateFee) {}
