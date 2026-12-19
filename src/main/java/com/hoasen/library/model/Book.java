package com.hoasen.library.model;

public class Book {

    private String bookId;
    private String title;
    private int availableCopies;
    private boolean reserved;

    public Book(String bookId, String title, int availableCopies) {
        this.bookId = bookId;
        this.title = title;
        this.availableCopies = availableCopies;
        this.reserved = false;
    }

    public String getBookId() { return bookId; }
    public String getTitle() { return title; }

    public int getAvailableCopies() { return availableCopies; }
    public void setAvailableCopies(int n) { this.availableCopies = n; }

    public boolean isReserved() { return reserved; }
    public void setReserved(boolean reserved) { this.reserved = reserved; }
}
