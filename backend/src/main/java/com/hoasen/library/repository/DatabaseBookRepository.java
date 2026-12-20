package com.hoasen.library.repository;

import com.hoasen.library.application.port.BookStore;
import com.hoasen.library.application.port.CataloguePage;
import com.hoasen.library.model.Book;
import com.hoasen.library.repository.jpa.BookJpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

/**
 * Ban that cua BookRepository, doc ghi xuong CSDL. Trong unit test cho LoanService thi dung
 * FakeBookRepository thay cho lop nay.
 */
@Repository
public class DatabaseBookRepository implements BookRepository, BookStore {

  private final BookJpaRepository jpa;

  public DatabaseBookRepository(BookJpaRepository jpa) {
    this.jpa = jpa;
  }

  @Override
  public Book findById(String bookId) {
    return jpa.findById(bookId).orElse(null);
  }

  @Override
  public void save(Book book) {
    jpa.save(book);
  }

  @Override
  public CataloguePage findPage(int page, int size, String query) {
    PageRequest request = PageRequest.of(page, size, Sort.by("bookId").ascending());
    Page<Book> result =
        query.isEmpty()
            ? jpa.findAll(request)
            : jpa.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(
                query, query, request);
    return new CataloguePage(
        result.getContent(), result.getNumber(), result.getSize(), result.getTotalElements());
  }
}
