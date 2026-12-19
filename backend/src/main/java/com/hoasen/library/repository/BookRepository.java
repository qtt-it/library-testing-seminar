package com.hoasen.library.repository;

import com.hoasen.library.model.Book;

// kept as an interface so tests can plug in a stub
public interface BookRepository {

    Book findById(String bookId);

    void save(Book book);
}
