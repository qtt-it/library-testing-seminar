package com.hoasen.library.application.port;

import com.hoasen.library.model.Book;
import java.util.List;

/** Persistence-neutral page returned by the catalogue port. */
public record CataloguePage(List<Book> items, int page, int size, long totalElements) {

  public int totalPages() {
    return totalElements == 0 ? 0 : (int) Math.ceil((double) totalElements / size);
  }

  public boolean first() {
    return page == 0;
  }

  public boolean last() {
    return totalPages() == 0 || page >= totalPages() - 1;
  }
}
