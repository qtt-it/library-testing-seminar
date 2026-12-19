package com.hoasen.library.stub;

import com.hoasen.library.model.Book;
import com.hoasen.library.repository.BookRepository;

import java.util.HashMap;
import java.util.Map;

/**
 * Stub for BookRepository.
 * No database, books live in a Map so tests stay fast.
 */
public class FakeBookRepository implements BookRepository {

    private Map<String, Book> store = new HashMap<>();

    public void add(Book book) {
        store.put(book.getBookId(), book);
    }

    @Override
    public Book findById(String bookId) {
        return store.get(bookId);
    }

    @Override
    public void save(Book book) {
        store.put(book.getBookId(), book);
    }
}
