package com.hoasen.library.application.port;

import com.hoasen.library.application.BookMetadata;
import com.hoasen.library.model.Book;

/** Outbound port for source-backed descriptive catalogue metadata. */
public interface BookMetadataSource {

  BookMetadata findFor(Book book);
}
