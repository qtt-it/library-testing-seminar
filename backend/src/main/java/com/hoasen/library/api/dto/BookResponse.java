package com.hoasen.library.api.dto;

import com.hoasen.library.model.Book;

public record BookResponse(
    String bookId,
    String title,
    String author,
    Integer publishedYear,
    String isbn,
    Integer pageCount,
    /** Dia chi anh bia ben Open Library, null neu sach khong co anh. */
    String coverUrl,
    int availableCopies,
    boolean reserved) {

  public static BookResponse of(Book b) {
    return new BookResponse(
        b.getBookId(),
        b.getTitle(),
        b.getAuthor(),
        b.getPublishedYear(),
        b.getIsbn(),
        b.getPageCount(),
        coverUrl(b.getCoverId()),
        b.getAvailableCopies(),
        b.isReserved());
  }

  private static String coverUrl(Integer coverId) {
    if (coverId == null) {
      return null;
    }
    return "https://covers.openlibrary.org/b/id/" + coverId + "-M.jpg";
  }
}
