package com.hoasen.library.application;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hoasen.library.application.port.BookStore;
import com.hoasen.library.application.port.CataloguePage;
import com.hoasen.library.application.port.MemberStore;
import com.hoasen.library.model.Book;
import com.hoasen.library.model.Member;
import com.hoasen.library.model.MemberType;
import com.hoasen.library.service.FeeCalculator;
import java.util.List;
import org.junit.jupiter.api.Test;

/** White-box boundary tests for small read use cases and their value objects. */
class QueryServiceBoundaryTest {

  @Test
  void catalogueQueryClampsPageSizeAndNormalizesTheSearchTerm() {
    CapturingBookStore books = new CapturingBookStore();
    CatalogueQueryService service = new CatalogueQueryService(books);

    service.findPage(-2, 0, null);
    assertEquals(0, books.page);
    assertEquals(1, books.size);
    assertEquals("", books.query);

    service.findPage(3, 101, "  clean architecture  ");
    assertEquals(3, books.page);
    assertEquals(100, books.size);
    assertEquals("clean architecture", books.query);
  }

  @Test
  void feeQueryDistinguishesUnknownMembersFromAValidQuote() {
    Member lecturer = new Member("GV001", "Lecturer", MemberType.LECTURER);
    MemberStore members = new SingleMemberStore(lecturer);
    FeeQueryService service = new FeeQueryService(new FeeCalculator(), members);

    assertFalse(service.quote("MISSING", 10).isPresent());
    FeeQuote quote = service.quote("GV001", 10).orElseThrow();
    assertEquals(10, quote.daysLate());
    assertEquals("LECTURER", quote.memberType());
    assertEquals(32500, quote.amount());
  }

  @Test
  void metadataAvailabilityUsesEachSourceFieldAndDefensivelyCopiesSubjects() {
    assertFalse(BookMetadata.unavailable().isAvailable());
    assertTrue(new BookMetadata("Description", null, null).isAvailable());
    assertTrue(new BookMetadata(null, List.of("Security"), null).isAvailable());
    assertTrue(
        new BookMetadata(null, List.of(), "https://openlibrary.org/works/OL1W").isAvailable());

    List<String> subjects = new java.util.ArrayList<>(List.of("Computing"));
    BookMetadata metadata = new BookMetadata(null, subjects, null);
    subjects.add("Mutated outside");
    assertEquals(List.of("Computing"), metadata.subjects());
  }

  @Test
  void pageMetadataCoversAnEmptyFirstPageAndTheLastNonemptyPage() {
    CataloguePage empty = new CataloguePage(List.of(), 0, 10, 0);
    CataloguePage first = new CataloguePage(List.of(), 0, 10, 11);
    CataloguePage last = new CataloguePage(List.of(), 1, 10, 11);

    assertEquals(0, empty.totalPages());
    assertTrue(empty.first());
    assertTrue(empty.last());
    assertEquals(2, first.totalPages());
    assertTrue(first.first());
    assertFalse(first.last());
    assertFalse(last.first());
    assertTrue(last.last());
  }

  private static final class CapturingBookStore implements BookStore {
    private int page;
    private int size;
    private String query;

    @Override
    public Book findById(String bookId) {
      return null;
    }

    @Override
    public void save(Book book) {}

    @Override
    public CataloguePage findPage(int page, int size, String query) {
      this.page = page;
      this.size = size;
      this.query = query;
      return new CataloguePage(List.of(), page, size, 0);
    }
  }

  private static final class SingleMemberStore implements MemberStore {
    private final Member member;

    private SingleMemberStore(Member member) {
      this.member = member;
    }

    @Override
    public Member findById(String memberId) {
      return member.getMemberId().equals(memberId) ? member : null;
    }

    @Override
    public Member findByIdentifierIgnoreCase(String identifier) {
      return null;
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
    public Member save(Member ignored) {
      return member;
    }
  }
}
