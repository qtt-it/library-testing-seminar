package com.hoasen.library.integration;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/**
 * HTTP contract tests against real Spring MVC, JPA, Flyway and a dedicated PostgreSQL schema. Every
 * mutating test is transactional so its seeded scenario is isolated from the next case; the
 * assertions deliberately include status and body fields, not only a happy-path status code.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class LoanApiIntegrationTest {

  @Autowired private MockMvc mvc;

  @Test
  @DisplayName("login accepts a member ID and returns every session field")
  void loginByMemberIdReturnsTheMember() throws Exception {
    mvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"memberId\":\"SV001\",\"password\":\"123456\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.memberId").value("SV001"))
        .andExpect(jsonPath("$.fullName").value("Quan Trung Thanh"))
        .andExpect(jsonPath("$.username").value("sv001"))
        .andExpect(jsonPath("$.email").value("sv001@library.hoasen.local"))
        .andExpect(jsonPath("$.type").value("STUDENT"))
        .andExpect(jsonPath("$.borrowedCount").value(0))
        .andExpect(jsonPath("$.unpaidFee").value(0.0))
        .andExpect(jsonPath("$.locked").value(false));
  }

  @Test
  @DisplayName("login accepts the registered username and email case-insensitively")
  void loginByUsernameAndEmailWorks() throws Exception {
    mvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"identifier\":\"SV001\",\"password\":\"123456\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.memberId").value("SV001"));

    mvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"identifier\":\"SV001@LIBRARY.HOASEN.LOCAL\",\"password\":\"123456\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.username").value("sv001"));
  }

  @Test
  @DisplayName("invalid or unknown credentials use the expected HTTP responses")
  void invalidCredentialsAreHandled() throws Exception {
    mvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"identifier\":\"SV001\",\"password\":\"nope\"}"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$").doesNotExist());

    mvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"identifier\":\"\",\"password\":\"123456\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
        .andExpect(jsonPath("$.message").value("Kiểm tra lại các trường được đánh dấu"))
        .andExpect(
            jsonPath("$.fields.identifier").value("Nhập username, email hoặc mã thành viên"));
  }

  @Test
  @DisplayName(
      "registration validates each input, reports conflicts, and creates a loginable account")
  void registrationContractIsDetailed() throws Exception {
    mvc.perform(
            post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"fullName\":\"A\",\"username\":\"!\",\"email\":\"not-an-email\",\"password\":\"short\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
        .andExpect(jsonPath("$.fields.fullName").value("Họ tên cần từ 2 đến 100 ký tự"))
        .andExpect(
            jsonPath("$.fields.username")
                .value("Username có 3–30 ký tự: chữ cái, số, dấu chấm, gạch dưới hoặc gạch ngang"))
        .andExpect(jsonPath("$.fields.email").value("Nhập một địa chỉ email hợp lệ"))
        .andExpect(jsonPath("$.fields.password").value("Mật khẩu cần từ 8 đến 64 ký tự"));

    mvc.perform(
            post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"fullName\":\"New Reader\",\"username\":\"sv001\",\"email\":\"reader@hoasen.edu.vn\",\"password\":\"password1\"}"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("IDENTITY_TAKEN"))
        .andExpect(jsonPath("$.fields.username").value("Username này đã được sử dụng"));

    mvc.perform(
            post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"fullName\":\"New Reader\",\"username\":\"new.reader\",\"email\":\"reader@hoasen.edu.vn\",\"password\":\"password1\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.memberId").value(org.hamcrest.Matchers.startsWith("USER")))
        .andExpect(jsonPath("$.fullName").value("New Reader"))
        .andExpect(jsonPath("$.username").value("new.reader"))
        .andExpect(jsonPath("$.email").value("reader@hoasen.edu.vn"))
        .andExpect(jsonPath("$.type").value("STUDENT"))
        .andExpect(jsonPath("$.borrowedCount").value(0))
        .andExpect(jsonPath("$.unpaidFee").value(0.0))
        .andExpect(jsonPath("$.locked").value(false));

    mvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"identifier\":\"reader@hoasen.edu.vn\",\"password\":\"password1\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.username").value("new.reader"));
  }

  @Test
  @DisplayName("the catalogue returns a stable paginated response with 120 books")
  void catalogueHasDetailedPagination() throws Exception {
    mvc.perform(get("/api/books").param("page", "0").param("size", "12"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.page").value(0))
        .andExpect(jsonPath("$.size").value(12))
        .andExpect(jsonPath("$.totalElements").value(120))
        .andExpect(jsonPath("$.totalPages").value(10))
        .andExpect(jsonPath("$.first").value(true))
        .andExpect(jsonPath("$.last").value(false))
        .andExpect(jsonPath("$.items", hasSize(12)))
        .andExpect(jsonPath("$.items[0].bookId").value("B001"))
        .andExpect(jsonPath("$.items[0].title").value("The Art of Software Testing"))
        .andExpect(jsonPath("$.items[0].author").value("Glenford J. Myers"))
        .andExpect(jsonPath("$.items[0].publishedYear").value(2004))
        .andExpect(jsonPath("$.items[0].isbn").value("0471469122"))
        .andExpect(jsonPath("$.items[0].pageCount").value(234))
        // Checks the SHAPE of the cover URL, not one id. Pinning the id makes
        // the test fail whenever a migration corrects a cover, which says
        // nothing about whether the endpoint works.
        .andExpect(
            jsonPath("$.items[0].coverUrl")
                .value(matchesPattern("https://covers\\.openlibrary\\.org/b/id/\\d+-M\\.jpg")))
        .andExpect(jsonPath("$.items[0].availableCopies").value(3))
        .andExpect(jsonPath("$.items[0].reserved").value(false));

    mvc.perform(get("/api/books").param("page", "9").param("size", "12"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.page").value(9))
        .andExpect(jsonPath("$.last").value(true))
        .andExpect(jsonPath("$.items", hasSize(12)))
        .andExpect(jsonPath("$.items[11].bookId").value("B120"));

    mvc.perform(get("/api/books").param("page", "-2").param("size", "999"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.page").value(0))
        .andExpect(jsonPath("$.size").value(100))
        .andExpect(jsonPath("$.items", hasSize(100)));
  }

  @Test
  @DisplayName("catalogue search paginates matching title and author fields")
  void catalogueSearchReturnsItsOwnPageMetadata() throws Exception {
    mvc.perform(get("/api/books").param("page", "0").param("size", "12").param("query", "Glenford"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.page").value(0))
        .andExpect(jsonPath("$.totalElements").value(1))
        .andExpect(jsonPath("$.totalPages").value(1))
        .andExpect(jsonPath("$.first").value(true))
        .andExpect(jsonPath("$.last").value(true))
        .andExpect(jsonPath("$.items[0].bookId").value("B001"));
  }

  @Test
  @DisplayName("borrow checks return localised reasons and complete action fields")
  void borrowChecksAreLocalisedAndShaped() throws Exception {
    mvc.perform(get("/api/loans/can-borrow").param("bookId", "B001").param("memberId", "SV002"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ok").value(false))
        .andExpect(jsonPath("$.reason").value("Đã mượn tối đa 3 quyển"))
        .andExpect(jsonPath("$.addedDays").value(nullValue()))
        .andExpect(jsonPath("$.dueDate").value(nullValue()));

    mvc.perform(
            get("/api/loans/can-borrow")
                .header("Accept-Language", "en")
                .param("bookId", "B001")
                .param("memberId", "SV002"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.reason").value("You have reached the 3-book limit"));

    mvc.perform(post("/api/loans/borrow").param("bookId", "B001").param("memberId", "SV999"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.ok").value(false))
        .andExpect(jsonPath("$.reason").value("Không tìm thấy thành viên"));
  }

  @Test
  @DisplayName("renewal returns its new due date and all failures keep their reason")
  void renewalContractIncludesDaysAndDueDate() throws Exception {
    mvc.perform(post("/api/loans/L005/renew"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ok").value(true))
        .andExpect(jsonPath("$.reason").value(""))
        .andExpect(jsonPath("$.addedDays").value(7))
        .andExpect(jsonPath("$.dueDate").value("2027-01-17"));

    mvc.perform(post("/api/loans/L001/renew").param("days", "3"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ok").value(true))
        .andExpect(jsonPath("$.addedDays").value(3))
        .andExpect(jsonPath("$.dueDate").value("2026-12-28"));

    mvc.perform(post("/api/loans/L001/renew").param("days", "8"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.ok").value(false))
        .andExpect(jsonPath("$.reason").value("Chỉ được chọn từ 1 đến 7 ngày cho mỗi lần gia hạn"));

    mvc.perform(post("/api/loans/L002/renew"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.ok").value(false))
        .andExpect(jsonPath("$.reason").value("Đã gia hạn đủ 2 lần"))
        .andExpect(jsonPath("$.addedDays").value(nullValue()))
        .andExpect(jsonPath("$.dueDate").value(nullValue()));

    mvc.perform(post("/api/loans/L003/renew"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.reason").value("Có người đặt trước quyển này"));

    mvc.perform(post("/api/loans/L999/renew"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.reason").value("Không tìm thấy phiếu mượn"));
  }

  @Test
  @DisplayName("returning preserves history, releases the limit, and rejects a second return")
  void returnBookCompletesTheLoanLifecycle() throws Exception {
    mvc.perform(delete("/api/loans/L001"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ok").value(true))
        .andExpect(jsonPath("$.reason").value(""))
        .andExpect(jsonPath("$.addedDays").value(nullValue()))
        .andExpect(jsonPath("$.dueDate").value(nullValue()));

    mvc.perform(get("/api/loans").param("memberId", "SV002"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[?(@.loanId == 'L001')].status").value(hasItem("RETURNED")))
        .andExpect(
            jsonPath("$[?(@.loanId == 'L001')].bookTitle")
                .value(hasItem("The Art of Software Testing")));

    mvc.perform(get("/api/loans/can-borrow").param("bookId", "B001").param("memberId", "SV002"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ok").value(true));

    mvc.perform(delete("/api/loans/L001"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.reason").value("Phiếu mượn này đã được trả"));
  }

  @Test
  @DisplayName("fee responses retain the input and correctly expose whole-VND values")
  void feesExposeAllResponseFields() throws Exception {
    mvc.perform(get("/api/fees/late").param("daysLate", "10").param("memberId", "SV001"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.daysLate").value(10))
        .andExpect(jsonPath("$.memberType").value("STUDENT"))
        .andExpect(jsonPath("$.fee").value(65000.0));

    mvc.perform(get("/api/fees/late").param("daysLate", "10").param("memberId", "GV001"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.daysLate").value(10))
        .andExpect(jsonPath("$.memberType").value("LECTURER"))
        .andExpect(jsonPath("$.fee").value(32500.0));

    mvc.perform(get("/api/fees/late").param("daysLate", "40").param("memberId", "SV001"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.fee").value(200000.0));

    mvc.perform(get("/api/fees/late").param("daysLate", "10").param("memberId", "SV999"))
        .andExpect(status().isNotFound());
  }
}
