package com.hoasen.library.api;

import com.hoasen.library.api.dto.BookResponse;
import com.hoasen.library.repository.jpa.BookJpaRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/books")
@Tag(name = "Danh muc sach", description = "Tra cuu sach trong thu vien")
public class BookController {

    private final BookJpaRepository books;

    public BookController(BookJpaRepository books) {
        this.books = books;
    }

    @Operation(
            summary = "Lay toan bo danh muc",
            description = "Tra ve ca sach da het ban, voi so ban con lai la 0.")
    @GetMapping
    public List<BookResponse> all() {
        return books.findAll().stream().map(BookResponse::of).toList();
    }
}
