package com.hoasen.library.blackbox;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hoasen.library.model.Book;
import com.hoasen.library.model.Loan;
import com.hoasen.library.model.LoanStatus;
import com.hoasen.library.service.LoanService;
import com.hoasen.library.stub.FakeBookRepository;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/**
 * Black box tests for renewLoan(), designed as a state transition table.
 *
 * <p>BORROWED --renew ok------> BORROWED, due date +7, count +1 BORROWED --past due------> OVERDUE,
 * refused BORROWED --two renewals--> BORROWED unchanged, refused BORROWED --reserved------>
 * BORROWED unchanged, refused OVERDUE --renew--------> refused, no further change
 *
 * <p>A refusal must leave the loan untouched. Several cases below assert the due date and the
 * renewal count as well as the return value, because a method that refuses but still moves the date
 * would pass a weaker test.
 */
public class RenewLoanStateTest {

  private static final LocalDate TODAY = LocalDate.of(2026, 12, 19);

  private LoanService service;
  private FakeBookRepository books;

  @BeforeEach
  void setUp() {
    books = new FakeBookRepository();

    books.add(new Book("B001", "The Art of Software Testing", 3));

    Book reserved = new Book("B004", "Refactoring", 2);
    reserved.setReserved(true);
    books.add(reserved);

    service = new LoanService(books);
  }

  private Loan openLoan(String bookId, LocalDate due) {
    return new Loan("L001", bookId, "SV002", TODAY.minusDays(14), due);
  }

  // --- the happy path ---

  @Test
  @DisplayName("an open loan well inside its term gains seven days")
  void renewMovesTheDueDateByAWeek() {
    Loan loan = openLoan("B001", LocalDate.of(2026, 12, 25));

    assertTrue(service.renewLoan(loan, TODAY));

    assertEquals(LocalDate.of(2027, 1, 1), loan.getDueDate());
    assertEquals(1, loan.getRenewCount());
    assertEquals(LoanStatus.BORROWED, loan.getStatus());
  }

  @Test
  @DisplayName("a member may select a shorter renewal period within the seven-day policy")
  void selectedRenewalPeriodMovesTheDueDateByTheChosenDays() {
    Loan loan = openLoan("B001", LocalDate.of(2026, 12, 25));

    assertTrue(service.renewLoan(loan, TODAY, 3));

    assertEquals(LocalDate.of(2026, 12, 28), loan.getDueDate());
    assertEquals(1, loan.getRenewCount());
  }

  @ParameterizedTest(name = "{0} selected days is outside the policy")
  @ValueSource(ints = {0, 8})
  @DisplayName("a selected renewal period must be from one through seven days")
  void renewalPeriodOutsideOneWeekIsRefusedWithoutChangingTheLoan(int requestedDays) {
    Loan loan = openLoan("B001", LocalDate.of(2026, 12, 25));

    assertFalse(service.renewLoan(loan, TODAY, requestedDays));

    assertEquals(LocalDate.of(2026, 12, 25), loan.getDueDate());
    assertEquals(0, loan.getRenewCount());
    assertEquals(LoanStatus.BORROWED, loan.getStatus());
  }

  @Test
  @DisplayName("a second renewal is allowed, a third is not")
  void renewalsRunOutAfterTwo() {
    Loan loan = openLoan("B001", LocalDate.of(2026, 12, 25));

    assertTrue(service.renewLoan(loan, TODAY));
    assertTrue(service.renewLoan(loan, TODAY));
    assertFalse(service.renewLoan(loan, TODAY));

    assertEquals(2, loan.getRenewCount());
    // the refused third attempt must not have moved the date
    assertEquals(LocalDate.of(2027, 1, 8), loan.getDueDate());
  }

  // --- boundary on the due date ---

  @Test
  @DisplayName("renewing on the due date itself still works")
  void dueTodayIsNotYetLate() {
    Loan loan = openLoan("B001", TODAY);

    assertTrue(service.renewLoan(loan, TODAY));
    assertEquals(LoanStatus.BORROWED, loan.getStatus());
  }

  @Test
  @DisplayName("one day past the due date flips the loan to overdue")
  void oneDayLateIsRefusedAndMarked() {
    Loan loan = openLoan("B001", TODAY.minusDays(1));

    assertFalse(service.renewLoan(loan, TODAY));

    assertEquals(LoanStatus.OVERDUE, loan.getStatus());
    assertEquals(0, loan.getRenewCount());
    assertEquals(TODAY.minusDays(1), loan.getDueDate());
  }

  // --- a reserved title ---

  @Test
  @DisplayName("a title someone else reserved cannot be renewed")
  void reservedTitleIsRefused() {
    Loan loan = openLoan("B004", LocalDate.of(2026, 12, 25));

    assertFalse(service.renewLoan(loan, TODAY));

    assertEquals(LocalDate.of(2026, 12, 25), loan.getDueDate());
    assertEquals(0, loan.getRenewCount());
    assertEquals(LoanStatus.BORROWED, loan.getStatus());
  }

  // --- states other than BORROWED ---

  @Test
  @DisplayName("an overdue loan cannot be renewed")
  void overdueLoanIsRefused() {
    Loan loan = openLoan("B001", LocalDate.of(2026, 12, 25));
    loan.setStatus(LoanStatus.OVERDUE);

    assertFalse(service.renewLoan(loan, TODAY));
  }

  @Test
  @DisplayName("a returned loan cannot be renewed")
  void returnedLoanIsRefused() {
    Loan loan = openLoan("B001", LocalDate.of(2026, 12, 25));
    loan.setStatus(LoanStatus.RETURNED);

    assertFalse(service.renewLoan(loan, TODAY));
    assertEquals(LoanStatus.RETURNED, loan.getStatus());
  }

  @Test
  @DisplayName("a loan reported lost cannot be renewed")
  void lostLoanIsRefused() {
    Loan loan = openLoan("B001", LocalDate.of(2026, 12, 25));
    loan.setStatus(LoanStatus.LOST);

    assertFalse(service.renewLoan(loan, TODAY));
  }

  @Test
  @DisplayName("a missing loan is refused rather than crashing")
  void nullLoanIsRefused() {
    assertFalse(service.renewLoan(null, TODAY));
  }

  // --- a title that is no longer in the catalogue ---

  @Test
  @DisplayName("a loan whose title has left the catalogue still renews")
  void unknownBookDoesNotBlockRenewal() {
    Loan loan = openLoan("B999", LocalDate.of(2026, 12, 25));

    // the reservation check reads null and lets it through, which is the
    // intended reading of BR-09: no book record means nobody reserved it
    assertTrue(service.renewLoan(loan, TODAY));
  }
}
