package com.hoasen.library.api.dto;

import com.hoasen.library.model.Book;

public record BookResponse(
        String bookId,
        String title,
        String author,
        int availableCopies,
        boolean reserved) {

    public static BookResponse of(Book b) {
        return new BookResponse(
                b.getBookId(),
                b.getTitle(),
                b.getAuthor(),
                b.getAvailableCopies(),
                b.isReserved());
    }
}
