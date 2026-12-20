package com.hoasen.library.application;

import com.hoasen.library.application.port.BookMetadataSource;
import com.hoasen.library.application.port.BookStore;
import java.util.Optional;
import org.springframework.stereotype.Service;

/** Read use case which keeps local availability separate from source descriptive metadata. */
@Service
public class BookDetailQueryService {

  private final BookStore books;
  private final BookMetadataSource metadata;

  public BookDetailQueryService(BookStore books, BookMetadataSource metadata) {
    this.books = books;
    this.metadata = metadata;
  }

  public Optional<BookDetails> findById(String bookId) {
    var book = books.findById(bookId);
    if (book == null) {
      return Optional.empty();
    }
    return Optional.of(new BookDetails(book, metadata.findFor(book)));
  }
}
