package com.hoasen.library.api;

import com.hoasen.library.api.dto.BookDetailResponse;
import com.hoasen.library.api.dto.BookPageResponse;
import com.hoasen.library.api.dto.BookResponse;
import com.hoasen.library.application.BookDetailQueryService;
import com.hoasen.library.application.CatalogueQueryService;
import com.hoasen.library.application.port.CataloguePage;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/books")
@Tag(name = "Danh muc sach", description = "Tra cuu sach trong thu vien")
public class BookController {

  private final CatalogueQueryService catalogue;
  private final BookDetailQueryService details;

  public BookController(CatalogueQueryService catalogue, BookDetailQueryService details) {
    this.catalogue = catalogue;
    this.details = details;
  }

  @Operation(
      summary = "Lay chi tiet mot sach",
      description = "Bao gom mo ta va chu de tu Open Library neu nguon dang kha dung.")
  @GetMapping("/{bookId}")
  public org.springframework.http.ResponseEntity<BookDetailResponse> detail(
      @PathVariable String bookId) {
    return details
        .findById(bookId)
        .map(BookDetailResponse::of)
        .map(org.springframework.http.ResponseEntity::ok)
        .orElseGet(() -> org.springframework.http.ResponseEntity.notFound().build());
  }

  @Operation(
      summary = "Lay mot trang danh muc",
      description =
          "Tra ve ca sach da het ban, voi so ban con lai la 0. "
              + "Trang bat dau tu 0; size toi da la 100 de ho tro lua chon phan trang tren giao dien.")
  @GetMapping
  public BookPageResponse page(
      @Parameter(description = "Trang, bat dau tu 0", example = "0")
          @RequestParam(defaultValue = "0")
          int page,
      @Parameter(description = "So sach tren mot trang, toi da 100", example = "10")
          @RequestParam(defaultValue = "10")
          int size,
      @Parameter(description = "Tim trong tieu de hoac tac gia", example = "testing")
          @RequestParam(defaultValue = "")
          String query) {

    CataloguePage result = catalogue.findPage(page, size, query);
    return new BookPageResponse(
        result.items().stream().map(BookResponse::of).toList(),
        result.page(),
        result.size(),
        result.totalElements(),
        result.totalPages(),
        result.first(),
        result.last());
  }
}
