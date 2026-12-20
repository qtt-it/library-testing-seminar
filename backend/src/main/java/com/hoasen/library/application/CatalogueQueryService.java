package com.hoasen.library.application;

import com.hoasen.library.application.port.BookStore;
import com.hoasen.library.application.port.CataloguePage;
import org.springframework.stereotype.Service;

/** Read-only catalogue use case. Pagination limits are enforced at the boundary. */
@Service
public class CatalogueQueryService {

  private final BookStore books;

  public CatalogueQueryService(BookStore books) {
    this.books = books;
  }

  public CataloguePage findPage(int page, int size, String query) {
    int safePage = Math.max(0, page);
    int safeSize = Math.min(100, Math.max(1, size));
    String keyword = query == null ? "" : query.trim();
    return books.findPage(safePage, safeSize, keyword);
  }
}
