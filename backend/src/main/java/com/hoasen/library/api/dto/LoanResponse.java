package com.hoasen.library.api.dto;

import com.hoasen.library.model.Loan;

import java.time.LocalDate;

public record LoanResponse(
        String loanId,
        String bookId,
        String bookTitle,
        String memberId,
        LocalDate borrowDate,
        LocalDate dueDate,
        int renewCount,
        String status) {

    public static LoanResponse of(Loan l, String bookTitle) {
        return new LoanResponse(
                l.getLoanId(),
                l.getBookId(),
                bookTitle,
                l.getMemberId(),
                l.getBorrowDate(),
                l.getDueDate(),
                l.getRenewCount(),
                l.getStatus().name());
    }
}
