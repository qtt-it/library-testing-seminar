package com.hoasen.library.application;

import com.hoasen.library.application.port.BookStore;
import com.hoasen.library.application.port.LoanStore;
import com.hoasen.library.application.port.MemberStore;
import com.hoasen.library.model.Book;
import com.hoasen.library.model.Loan;
import com.hoasen.library.model.LoanStatus;
import com.hoasen.library.model.Member;
import com.hoasen.library.service.FeeCalculator;
import com.hoasen.library.service.LoanService;
import jakarta.transaction.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

/**
 * Coordinates state changes for the loan use cases. HTTP controllers only translate requests and
 * responses; borrowing rules remain in {@link LoanService}.
 */
@Service
public class LoanApplicationService {

  private final LoanService loanService;
  private final LoanStore loans;
  private final BookStore books;
  private final MemberStore members;
  private final FeeCalculator fees;

  public LoanApplicationService(
      LoanService loanService,
      LoanStore loans,
      BookStore books,
      MemberStore members,
      FeeCalculator fees) {
    this.loanService = loanService;
    this.loans = loans;
    this.books = books;
    this.members = members;
    this.fees = fees;
  }

  public List<LoanSummary> findForMember(String memberId) {
    Member member = members.findById(memberId);
    return loans.findByMemberId(memberId).stream()
        .map(loan -> toSummary(loan, books.findById(loan.getBookId()), member))
        .toList();
  }

  public LoanOperation canBorrow(String bookId, String memberId) {
    Member member = members.findById(memberId);
    if (member == null) {
      return LoanOperation.refused(LoanOperation.Status.NOT_FOUND, "api.member.notFound");
    }

    if (loanService.canBorrow(bookId, member)) {
      return LoanOperation.ok();
    }
    return borrowRefusal(bookId, member);
  }

  @Transactional
  public LoanOperation borrow(String bookId, String memberId) {
    Member member = members.findById(memberId);
    if (member == null) {
      return LoanOperation.refused(LoanOperation.Status.NOT_FOUND, "api.member.notFound");
    }

    if (!loanService.canBorrow(bookId, member)) {
      return borrowRefusal(bookId, member);
    }

    Book book = books.findById(bookId);
    if (book == null) {
      return LoanOperation.refused(LoanOperation.Status.BAD_REQUEST, "api.borrow.soldOut");
    }

    LocalDate today = LocalDate.now();
    loans.save(new Loan(nextLoanId(), bookId, memberId, today, today.plusDays(14)));
    book.setAvailableCopies(book.getAvailableCopies() - 1);
    books.save(book);
    member.setBorrowedCount(member.getBorrowedCount() + 1);
    members.save(member);
    return LoanOperation.ok();
  }

  @Transactional
  public LoanOperation renew(String loanId) {
    return renew(loanId, LoanService.RENEW_DAYS);
  }

  @Transactional
  public LoanOperation renew(String loanId, int requestedDays) {
    Loan loan = loans.findById(loanId);
    if (loan == null) {
      return LoanOperation.refused(LoanOperation.Status.NOT_FOUND, "api.loan.notFound");
    }
    if (requestedDays < 1 || requestedDays > LoanService.RENEW_DAYS) {
      return LoanOperation.refused(LoanOperation.Status.BAD_REQUEST, "api.renew.invalidDays");
    }

    LoanStatus before = loan.getStatus();
    int renewsBefore = loan.getRenewCount();
    boolean renewed = loanService.renewLoan(loan, LocalDate.now(), requestedDays);
    // The domain service may mark an overdue loan, even when it refuses renewal.
    loans.save(loan);

    if (renewed) {
      return LoanOperation.renewed(requestedDays, loan.getDueDate());
    }
    return renewRefusal(loan, before, renewsBefore);
  }

  @Transactional
  public LoanOperation returnBook(String loanId) {
    Loan loan = loans.findById(loanId);
    if (loan == null) {
      return LoanOperation.refused(LoanOperation.Status.NOT_FOUND, "api.loan.notFound");
    }
    if (loan.getStatus() == LoanStatus.RETURNED) {
      return LoanOperation.refused(LoanOperation.Status.BAD_REQUEST, "api.loan.alreadyReturned");
    }
    if (loan.getStatus() == LoanStatus.LOST) {
      return LoanOperation.refused(LoanOperation.Status.BAD_REQUEST, "api.loan.lostCannotReturn");
    }

    Book book = books.findById(loan.getBookId());
    Member member = members.findById(loan.getMemberId());
    if (book == null || member == null) {
      return LoanOperation.refused(LoanOperation.Status.NOT_FOUND, "api.loan.relatedDataMissing");
    }

    loan.setStatus(LoanStatus.RETURNED);
    book.setAvailableCopies(book.getAvailableCopies() + 1);
    member.setBorrowedCount(Math.max(0, member.getBorrowedCount() - 1));
    loans.save(loan);
    books.save(book);
    members.save(member);
    return LoanOperation.ok();
  }

  private LoanOperation borrowRefusal(String bookId, Member member) {
    if (member.isLocked()) {
      return LoanOperation.refused(LoanOperation.Status.BAD_REQUEST, "api.borrow.accountLocked");
    }
    Book book = books.findById(bookId);
    if (book == null || book.getAvailableCopies() <= 0) {
      return LoanOperation.refused(LoanOperation.Status.BAD_REQUEST, "api.borrow.soldOut");
    }
    if (member.getUnpaidFee() > LoanService.MAX_UNPAID_FEE) {
      return LoanOperation.refused(LoanOperation.Status.BAD_REQUEST, "api.borrow.unpaidFee");
    }
    return LoanOperation.refused(
        LoanOperation.Status.BAD_REQUEST,
        "api.borrow.limitReached",
        Map.of("limit", String.valueOf(loanService.borrowLimitOf(member))));
  }

  private LoanOperation renewRefusal(Loan loan, LoanStatus before, int renewsBefore) {
    if (before != LoanStatus.BORROWED) {
      return LoanOperation.refused(LoanOperation.Status.BAD_REQUEST, "api.renew.inactive");
    }
    if (loan.getStatus() == LoanStatus.OVERDUE) {
      return LoanOperation.refused(LoanOperation.Status.BAD_REQUEST, "api.renew.overdue");
    }
    if (renewsBefore >= LoanService.MAX_RENEWALS) {
      return LoanOperation.refused(
          LoanOperation.Status.BAD_REQUEST,
          "api.renew.limitReached",
          Map.of("limit", String.valueOf(LoanService.MAX_RENEWALS)));
    }
    return LoanOperation.refused(LoanOperation.Status.BAD_REQUEST, "api.renew.reserved");
  }

  private LoanSummary toSummary(Loan loan, Book book, Member member) {
    int daysLate =
        switch (loan.getStatus()) {
          case BORROWED, OVERDUE ->
              Math.max(
                  0,
                  (int)
                      java.time.temporal.ChronoUnit.DAYS.between(
                          loan.getDueDate(), LocalDate.now()));
          case RETURNED, LOST -> 0;
        };
    double estimatedLateFee =
        daysLate == 0 || member == null ? 0 : fees.calculateLateFee(daysLate, member);
    return new LoanSummary(
        loan.getLoanId(),
        loan.getBookId(),
        book == null ? "" : book.getTitle(),
        loan.getMemberId(),
        loan.getBorrowDate(),
        loan.getDueDate(),
        loan.getRenewCount(),
        loan.getStatus().name(),
        daysLate,
        estimatedLateFee);
  }

  private String nextLoanId() {
    return "L" + System.currentTimeMillis();
  }
}
