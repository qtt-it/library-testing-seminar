package com.hoasen.library.application.port;

import com.hoasen.library.model.Book;

/** Outbound port for book lookup, stock updates and catalogue browsing. */
public interface BookStore {

  Book findById(String bookId);

  void save(Book book);

  CataloguePage findPage(int page, int size, String query);
}
