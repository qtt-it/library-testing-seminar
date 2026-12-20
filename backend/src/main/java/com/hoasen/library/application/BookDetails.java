package com.hoasen.library.application;

import com.hoasen.library.model.Book;

/** Read model for one book and its source-attributed descriptive metadata. */
public record BookDetails(Book book, BookMetadata metadata) {}
