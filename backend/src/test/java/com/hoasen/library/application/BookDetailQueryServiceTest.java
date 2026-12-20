package com.hoasen.library.application;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hoasen.library.application.port.BookMetadataSource;
import com.hoasen.library.application.port.BookStore;
import com.hoasen.library.application.port.CataloguePage;
import com.hoasen.library.model.Book;
import java.util.List;
import org.junit.jupiter.api.Test;

class BookDetailQueryServiceTest {

  @Test
  void combinesLocalStockWithSourceDescriptiveMetadata() {
    Book book = new Book("B018", "Hacking for Dummies", 2);
    BookStore store = new OneBookStore(book);
    BookMetadataSource source =
        ignored ->
            new BookMetadata(
                "An introduction to practical computer security.",
                List.of("Computer security", "Computers"),
                "https://openlibrary.org/works/OL6035941W");

    var result = new BookDetailQueryService(store, source).findById("B018");

    assertTrue(result.isPresent());
    assertEquals(2, result.orElseThrow().book().getAvailableCopies());
    assertTrue(result.orElseThrow().metadata().isAvailable());
    assertEquals(2, result.orElseThrow().metadata().subjects().size());
  }

  @Test
  void returnsEmptyForAnUnknownLocalBookWithoutCallingTheSource() {
    BookMetadataSource source =
        ignored -> {
          throw new AssertionError("Source should not be queried");
        };
    BookStore store = new OneBookStore(null);

    var result = new BookDetailQueryService(store, source).findById("MISSING");

    assertFalse(result.isPresent());
  }

  private static final class OneBookStore implements BookStore {
    private final Book book;

    private OneBookStore(Book book) {
      this.book = book;
    }

    @Override
    public Book findById(String bookId) {
      return book != null && book.getBookId().equals(bookId) ? book : null;
    }

    @Override
    public void save(Book ignored) {}

    @Override
    public CataloguePage findPage(int page, int size, String query) {
      return new CataloguePage(
          book == null ? List.of() : List.of(book), page, size, book == null ? 0 : 1);
    }
  }
}
