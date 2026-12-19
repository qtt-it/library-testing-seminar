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

    // JPA can nay
    protected Book() {
    }

    public Book(String bookId, String title, int availableCopies) {
        this.bookId = bookId;
        this.title = title;
        this.availableCopies = availableCopies;
        this.reserved = false;
    }

    public String getBookId() { return bookId; }
    public String getTitle() { return title; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public int getAvailableCopies() { return availableCopies; }
    public void setAvailableCopies(int n) { this.availableCopies = n; }

    public boolean isReserved() { return reserved; }
    public void setReserved(boolean reserved) { this.reserved = reserved; }
}
