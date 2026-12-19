package com.hoasen.library.model;

import java.time.LocalDate;

public class Loan {

    private String loanId;
    private String bookId;
    private String memberId;
    private LocalDate borrowDate;
    private LocalDate dueDate;
    private int renewCount;
    private LoanStatus status;

    public Loan(String loanId, String bookId, String memberId,
                LocalDate borrowDate, LocalDate dueDate) {
        this.loanId = loanId;
        this.bookId = bookId;
        this.memberId = memberId;
        this.borrowDate = borrowDate;
        this.dueDate = dueDate;
        this.renewCount = 0;
        this.status = LoanStatus.BORROWED;
    }

    public String getLoanId() { return loanId; }
    public String getBookId() { return bookId; }
    public String getMemberId() { return memberId; }
    public LocalDate getBorrowDate() { return borrowDate; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public int getRenewCount() { return renewCount; }
    public void setRenewCount(int n) { this.renewCount = n; }

    public LoanStatus getStatus() { return status; }
    public void setStatus(LoanStatus status) { this.status = status; }
}
