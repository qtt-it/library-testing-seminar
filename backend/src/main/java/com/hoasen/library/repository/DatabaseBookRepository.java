package com.hoasen.library.repository;

import com.hoasen.library.model.Book;
import com.hoasen.library.repository.jpa.BookJpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Ban that cua BookRepository, doc ghi xuong CSDL.
 * Trong unit test cho LoanService thi dung FakeBookRepository thay cho lop nay.
 */
@Repository
public class DatabaseBookRepository implements BookRepository {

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
}
