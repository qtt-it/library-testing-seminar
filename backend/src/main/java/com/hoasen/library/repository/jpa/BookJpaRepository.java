package com.hoasen.library.repository.jpa;

import com.hoasen.library.model.Book;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookJpaRepository extends JpaRepository<Book, String> {

  Page<Book> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(
      String title, String author, Pageable pageable);
}
