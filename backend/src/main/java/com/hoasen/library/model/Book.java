package com.hoasen.library.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "book")
public class Book {

  @Id
  @Column(name = "book_id")
  private String bookId;

  private String title;

  private String author;

  @Column(name = "available_copies")
  private int availableCopies;

  private boolean reserved;

  @Column(name = "published_year")
  private Integer publishedYear;

  private String isbn;

  @Column(name = "page_count")
  private Integer pageCount;

  /** Ma anh bia ben Open Library. Anh o https://covers.openlibrary.org/b/id/{coverId}-M.jpg */
  @Column(name = "cover_id")
  private Integer coverId;

  /**
   * Open Library work key used to retrieve a source description and subjects on the detail view.
   */
  @Column(name = "open_library_work_key")
  private String openLibraryWorkKey;

  // JPA can nay
  protected Book() {}

  public Book(String bookId, String title, int availableCopies) {
    this.bookId = bookId;
    this.title = title;
    this.availableCopies = availableCopies;
    this.reserved = false;
  }

  public String getBookId() {
    return bookId;
  }

  public String getTitle() {
    return title;
  }

  public String getAuthor() {
    return author;
  }

  public void setAuthor(String author) {
    this.author = author;
  }

  public int getAvailableCopies() {
    return availableCopies;
  }

  public void setAvailableCopies(int n) {
    this.availableCopies = n;
  }

  public boolean isReserved() {
    return reserved;
  }

  public void setReserved(boolean reserved) {
    this.reserved = reserved;
  }

  public Integer getPublishedYear() {
    return publishedYear;
  }

  public void setPublishedYear(Integer y) {
    this.publishedYear = y;
  }

  public String getIsbn() {
    return isbn;
  }

  public void setIsbn(String isbn) {
    this.isbn = isbn;
  }

  public Integer getPageCount() {
    return pageCount;
  }

  public void setPageCount(Integer n) {
    this.pageCount = n;
  }

  public Integer getCoverId() {
    return coverId;
  }

  public void setCoverId(Integer id) {
    this.coverId = id;
  }

  public String getOpenLibraryWorkKey() {
    return openLibraryWorkKey;
  }

  public void setOpenLibraryWorkKey(String openLibraryWorkKey) {
    this.openLibraryWorkKey = openLibraryWorkKey;
  }
}
