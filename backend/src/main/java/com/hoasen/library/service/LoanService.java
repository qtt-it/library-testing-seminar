package com.hoasen.library.service;

import com.hoasen.library.model.Book;
import com.hoasen.library.model.Loan;
import com.hoasen.library.model.LoanStatus;
import com.hoasen.library.model.Member;
import com.hoasen.library.model.MemberType;
import com.hoasen.library.repository.BookRepository;
import java.time.LocalDate;
import org.springframework.stereotype.Service;

/** Borrowing and renewal rules. Business rules BR-06 to BR-10. */
@Service
public class LoanService {

  public static final int STUDENT_LIMIT = 3;
  public static final int LECTURER_LIMIT = 10;

  // BR-07
  public static final double MAX_UNPAID_FEE = 50000;

  // BR-08
  public static final int MAX_RENEWALS = 2;
  public static final int RENEW_DAYS = 7;

  private BookRepository bookRepository;

  public LoanService(BookRepository bookRepository) {
    this.bookRepository = bookRepository;
  }

  /** BR-06, BR-07. Decides whether a member may borrow a book. */
  public boolean canBorrow(String bookId, Member member) {

    if (member == null) {
      return false;
    }

    // a locked account cannot borrow anything
    if (member.isLocked()) {
      return false;
    }

    Book book = bookRepository.findById(bookId);
    if (book == null || book.getAvailableCopies() <= 0) {
      return false;
    }

    if (member.getUnpaidFee() > MAX_UNPAID_FEE) {
      return false;
    }

    int limit = borrowLimitOf(member);
    if (member.getBorrowedCount() >= limit) {
      return false;
    }

    return true;
  }

  /** Domain policy reused by application use cases when explaining a refusal. */
  public int borrowLimitOf(Member member) {
    if (member.getType() == MemberType.STUDENT) {
      return STUDENT_LIMIT;
    }
    return LECTURER_LIMIT;
  }

  /**
   * BR-08, BR-09, BR-10. Keeps the legacy one-week default for existing callers. The selectable
   * overload below permits one through seven days. Both return false when a rule blocks renewal.
   */
  public boolean renewLoan(Loan loan, LocalDate today) {
    return renewLoan(loan, today, RENEW_DAYS);
  }

  /** Extends an eligible loan by a member-selected number of days, up to one policy week. */
  public boolean renewLoan(Loan loan, LocalDate today, int requestedDays) {

    if (loan == null) {
      return false;
    }

    if (requestedDays < 1 || requestedDays > RENEW_DAYS) {
      return false;
    }

    // only an active loan can be renewed
    if (loan.getStatus() != LoanStatus.BORROWED) {
      return false;
    }

    // BR-10, already late, the member has to return it first
    if (today.isAfter(loan.getDueDate())) {
      loan.setStatus(LoanStatus.OVERDUE);
      return false;
    }

    if (loan.getRenewCount() >= MAX_RENEWALS) {
      return false;
    }

    // BR-09, someone else is waiting for this title
    Book book = bookRepository.findById(loan.getBookId());
    if (book != null && book.isReserved()) {
      return false;
    }

    loan.setDueDate(loan.getDueDate().plusDays(requestedDays));
    loan.setRenewCount(loan.getRenewCount() + 1);
    return true;
  }
}
