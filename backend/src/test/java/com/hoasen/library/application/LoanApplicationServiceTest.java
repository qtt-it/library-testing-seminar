package com.hoasen.library.application;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hoasen.library.application.port.BookStore;
import com.hoasen.library.application.port.CataloguePage;
import com.hoasen.library.application.port.LoanStore;
import com.hoasen.library.application.port.MemberStore;
import com.hoasen.library.model.Book;
import com.hoasen.library.model.Loan;
import com.hoasen.library.model.LoanStatus;
import com.hoasen.library.model.Member;
import com.hoasen.library.model.MemberType;
import com.hoasen.library.service.FeeCalculator;
import com.hoasen.library.service.LoanService;
import com.hoasen.library.stub.FakeBookRepository;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Application-layer tests use in-memory ports. They prove command orchestration without a
 * controller, a database, or HTTP-specific DTOs.
 */
class LoanApplicationServiceTest {

  private InMemoryBookStore books;
  private InMemoryMemberStore members;
  private InMemoryLoanStore loans;
  private FakeBookRepository domainBooks;
  private LoanApplicationService service;

  @BeforeEach
  void setUp() {
    books = new InMemoryBookStore();
    members = new InMemoryMemberStore();
    loans = new InMemoryLoanStore();

    Book book = new Book("B001", "The Art of Software Testing", 2);
    books.save(book);
    members.save(new Member("SV001", "Reader", MemberType.STUDENT));

    domainBooks = new FakeBookRepository();
    domainBooks.add(book);
    service =
        new LoanApplicationService(
            new LoanService(domainBooks), loans, books, members, new FeeCalculator());
  }

  @Test
  void borrowThenReturnKeepsHistoryAndRestoresEveryCounter() {
    LoanOperation borrowed = service.borrow("B001", "SV001");

    assertEquals(LoanOperation.Status.OK, borrowed.status());
    assertEquals(1, books.findById("B001").getAvailableCopies());
    assertEquals(1, members.findById("SV001").getBorrowedCount());
    assertEquals(1, loans.records.size());

    String loanId = loans.records.keySet().iterator().next();
    LoanOperation returned = service.returnBook(loanId);

    assertEquals(LoanOperation.Status.OK, returned.status());
    assertEquals(2, books.findById("B001").getAvailableCopies());
    assertEquals(0, members.findById("SV001").getBorrowedCount());
    assertEquals(LoanStatus.RETURNED, loans.findById(loanId).getStatus());
    assertEquals(1, service.findForMember("SV001").size(), "history is preserved");
  }

  @Test
  void refusalContainsTheRuleKeyAndDoesNotChangeStock() {
    Member member = members.findById("SV001");
    member.setBorrowedCount(3);

    LoanOperation result = service.borrow("B001", "SV001");

    assertEquals(LoanOperation.Status.BAD_REQUEST, result.status());
    assertEquals("api.borrow.limitReached", result.messageKey());
    assertEquals("3", result.messageArguments().get("limit"));
    assertEquals(2, books.findById("B001").getAvailableCopies());
    assertTrue(loans.records.isEmpty());
  }

  @Test
  void canBorrowExposesEveryBusinessRefusalWithoutWritingState() {
    assertEquals(LoanOperation.Status.NOT_FOUND, service.canBorrow("B001", "MISSING").status());
    assertEquals(LoanOperation.Status.OK, service.canBorrow("B001", "SV001").status());
    assertEquals("api.borrow.soldOut", service.canBorrow("B404", "SV001").messageKey());

    Member member = members.findById("SV001");
    member.setLocked(true);
    assertEquals("api.borrow.accountLocked", service.canBorrow("B001", "SV001").messageKey());

    member.setLocked(false);
    books.findById("B001").setAvailableCopies(0);
    assertEquals("api.borrow.soldOut", service.canBorrow("B001", "SV001").messageKey());

    books.findById("B001").setAvailableCopies(2);
    member.setUnpaidFee(LoanService.MAX_UNPAID_FEE + 1);
    assertEquals("api.borrow.unpaidFee", service.canBorrow("B001", "SV001").messageKey());

    member.setUnpaidFee(0);
    member.setBorrowedCount(LoanService.STUDENT_LIMIT);
    LoanOperation limited = service.canBorrow("B001", "SV001");
    assertEquals("api.borrow.limitReached", limited.messageKey());
    assertEquals("3", limited.messageArguments().get("limit"));
    assertTrue(loans.records.isEmpty(), "can-borrow must remain a read-only check");
  }

  @Test
  void borrowRejectsAMissingMemberOrAnInconsistentStoreWithoutMutatingCounters() {
    LoanOperation missingMember = service.borrow("B001", "MISSING");
    assertEquals(LoanOperation.Status.NOT_FOUND, missingMember.status());
    assertEquals("api.member.notFound", missingMember.messageKey());

    domainBooks.add(new Book("DOMAIN_ONLY", "Only in the policy stub", 1));
    LoanOperation missingStoreBook = service.borrow("DOMAIN_ONLY", "SV001");

    assertEquals(LoanOperation.Status.BAD_REQUEST, missingStoreBook.status());
    assertEquals("api.borrow.soldOut", missingStoreBook.messageKey());
    assertEquals(2, books.findById("B001").getAvailableCopies());
    assertEquals(0, members.findById("SV001").getBorrowedCount());
    assertTrue(loans.records.isEmpty());
  }

  @Test
  void renewalReturnsAUsefulDueDateAndExplainsAnExhaustedAllowance() {
    LocalDate originalDueDate = LocalDate.now().plusDays(3);
    Loan loan = new Loan("L001", "B001", "SV001", LocalDate.now().minusDays(11), originalDueDate);
    loans.save(loan);

    LoanOperation first = service.renew("L001");
    LoanOperation second = service.renew("L001");
    LoanOperation exhausted = service.renew("L001");

    assertEquals(LoanOperation.Status.OK, first.status());
    assertEquals(7, first.addedDays());
    assertNotNull(first.dueDate());
    assertEquals(LoanOperation.Status.OK, second.status());
    assertFalse(exhausted.status() == LoanOperation.Status.OK);
    assertEquals("api.renew.limitReached", exhausted.messageKey());
    assertEquals(2, loans.findById("L001").getRenewCount());
  }

  @Test
  void renewalReportsEachRejectedStateAndDoesNotHideAnOverdueTransition() {
    assertEquals(LoanOperation.Status.NOT_FOUND, service.renew("MISSING", 7).status());
    Loan invalidDays =
        new Loan("L-INVALID", "B001", "SV001", LocalDate.now(), LocalDate.now().plusDays(1));
    loans.save(invalidDays);
    assertEquals("api.renew.invalidDays", service.renew("L-INVALID", 0).messageKey());
    assertEquals("api.renew.invalidDays", service.renew("L-INVALID", 8).messageKey());

    Loan overdue =
        new Loan(
            "L-OVERDUE",
            "B001",
            "SV001",
            LocalDate.now().minusDays(20),
            LocalDate.now().minusDays(1));
    loans.save(overdue);
    LoanOperation overdueResult = service.renew("L-OVERDUE", 7);
    assertEquals("api.renew.overdue", overdueResult.messageKey());
    assertEquals(LoanStatus.OVERDUE, overdue.getStatus());

    Loan exhausted =
        new Loan("L-EXHAUSTED", "B001", "SV001", LocalDate.now(), LocalDate.now().plusDays(1));
    exhausted.setRenewCount(LoanService.MAX_RENEWALS);
    loans.save(exhausted);
    assertEquals("api.renew.limitReached", service.renew("L-EXHAUSTED", 7).messageKey());

    Loan inactive =
        new Loan("L-RETURNED", "B001", "SV001", LocalDate.now(), LocalDate.now().plusDays(1));
    inactive.setStatus(LoanStatus.RETURNED);
    loans.save(inactive);
    assertEquals("api.renew.inactive", service.renew("L-RETURNED", 7).messageKey());

    books.findById("B001").setReserved(true);
    Loan reserved =
        new Loan("L-RESERVED", "B001", "SV001", LocalDate.now(), LocalDate.now().plusDays(1));
    loans.save(reserved);
    assertEquals("api.renew.reserved", service.renew("L-RESERVED", 7).messageKey());
  }

  @Test
  void returnRejectsEveryInvalidLifecycleAndPreservesANonnegativeBorrowCount() {
    assertEquals(LoanOperation.Status.NOT_FOUND, service.returnBook("MISSING").status());

    Loan returned =
        new Loan("L-RETURNED", "B001", "SV001", LocalDate.now(), LocalDate.now().plusDays(1));
    returned.setStatus(LoanStatus.RETURNED);
    loans.save(returned);
    assertEquals("api.loan.alreadyReturned", service.returnBook("L-RETURNED").messageKey());

    Loan lost = new Loan("L-LOST", "B001", "SV001", LocalDate.now(), LocalDate.now().plusDays(1));
    lost.setStatus(LoanStatus.LOST);
    loans.save(lost);
    assertEquals("api.loan.lostCannotReturn", service.returnBook("L-LOST").messageKey());

    loans.save(
        new Loan("L-NO-BOOK", "B404", "SV001", LocalDate.now(), LocalDate.now().plusDays(1)));
    assertEquals("api.loan.relatedDataMissing", service.returnBook("L-NO-BOOK").messageKey());

    loans.save(
        new Loan("L-NO-MEMBER", "B001", "SV404", LocalDate.now(), LocalDate.now().plusDays(1)));
    assertEquals("api.loan.relatedDataMissing", service.returnBook("L-NO-MEMBER").messageKey());

    members.findById("SV001").setBorrowedCount(0);
    loans.save(new Loan("L-ZERO", "B001", "SV001", LocalDate.now(), LocalDate.now().plusDays(1)));
    assertEquals(LoanOperation.Status.OK, service.returnBook("L-ZERO").status());
    assertEquals(0, members.findById("SV001").getBorrowedCount());
  }

  @Test
  void loanSummaryCarriesABackendCalculatedLateFee() {
    loans.save(
        new Loan(
            "L009", "B001", "SV001", LocalDate.now().minusDays(25), LocalDate.now().minusDays(10)));

    LoanSummary summary = service.findForMember("SV001").get(0);

    assertEquals(10, summary.daysLate());
    assertEquals(65000, summary.estimatedLateFee());
  }

  @Test
  void loanSummariesCoverCurrentMissingAndFinishedRecordsWithoutInventingFees() {
    Loan current =
        new Loan("L-CURRENT", "B001", "SV001", LocalDate.now(), LocalDate.now().plusDays(1));
    Loan missingBook =
        new Loan("L-NO-BOOK", "B404", "SV001", LocalDate.now(), LocalDate.now().plusDays(1));
    Loan returned =
        new Loan(
            "L-RETURNED",
            "B001",
            "SV001",
            LocalDate.now().minusDays(20),
            LocalDate.now().minusDays(10));
    returned.setStatus(LoanStatus.RETURNED);
    Loan lost =
        new Loan(
            "L-LOST",
            "B001",
            "SV001",
            LocalDate.now().minusDays(20),
            LocalDate.now().minusDays(10));
    lost.setStatus(LoanStatus.LOST);
    Loan missingMember =
        new Loan(
            "L-NO-MEMBER",
            "B001",
            "SV404",
            LocalDate.now().minusDays(3),
            LocalDate.now().minusDays(2));
    loans.save(current);
    loans.save(missingBook);
    loans.save(returned);
    loans.save(lost);
    loans.save(missingMember);

    assertEquals(0, summaryFor("SV001", "L-CURRENT").daysLate());
    assertEquals(0, summaryFor("SV001", "L-CURRENT").estimatedLateFee());
    assertEquals("", summaryFor("SV001", "L-NO-BOOK").bookTitle());
    assertEquals(0, summaryFor("SV001", "L-RETURNED").daysLate());
    assertEquals(0, summaryFor("SV001", "L-LOST").daysLate());
    assertEquals(2, summaryFor("SV404", "L-NO-MEMBER").daysLate());
    assertEquals(0, summaryFor("SV404", "L-NO-MEMBER").estimatedLateFee());
  }

  private LoanSummary summaryFor(String memberId, String loanId) {
    return service.findForMember(memberId).stream()
        .filter(summary -> summary.loanId().equals(loanId))
        .findFirst()
        .orElseThrow();
  }

  private static final class InMemoryBookStore implements BookStore {
    private final Map<String, Book> records = new HashMap<>();

    @Override
    public Book findById(String bookId) {
      return records.get(bookId);
    }

    @Override
    public void save(Book book) {
      records.put(book.getBookId(), book);
    }

    @Override
    public CataloguePage findPage(int page, int size, String query) {
      return new CataloguePage(new ArrayList<>(records.values()), page, size, records.size());
    }
  }

  private static final class InMemoryMemberStore implements MemberStore {
    private final Map<String, Member> records = new HashMap<>();

    @Override
    public Member findById(String memberId) {
      return records.get(memberId);
    }

    @Override
    public Member findByIdentifierIgnoreCase(String identifier) {
      return records.values().stream()
          .filter(member -> member.getMemberId().equalsIgnoreCase(identifier))
          .findFirst()
          .orElse(null);
    }

    @Override
    public boolean usernameExistsIgnoreCase(String username) {
      return false;
    }

    @Override
    public boolean emailExistsIgnoreCase(String email) {
      return false;
    }

    @Override
    public Member save(Member member) {
      records.put(member.getMemberId(), member);
      return member;
    }
  }

  private static final class InMemoryLoanStore implements LoanStore {
    private final Map<String, Loan> records = new HashMap<>();

    @Override
    public Loan findById(String loanId) {
      return records.get(loanId);
    }

    @Override
    public List<Loan> findByMemberId(String memberId) {
      return records.values().stream().filter(loan -> loan.getMemberId().equals(memberId)).toList();
    }

    @Override
    public Loan save(Loan loan) {
      records.put(loan.getLoanId(), loan);
      return loan;
    }
  }
}
