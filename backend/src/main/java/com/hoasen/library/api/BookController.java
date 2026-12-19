package com.hoasen.library.api;

import com.hoasen.library.api.dto.BookResponse;
import com.hoasen.library.repository.jpa.BookJpaRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookJpaRepository books;

    public BookController(BookJpaRepository books) {
        this.books = books;
    }

    @GetMapping
    public List<BookResponse> all() {
        return books.findAll().stream().map(BookResponse::of).toList();
    }
}
