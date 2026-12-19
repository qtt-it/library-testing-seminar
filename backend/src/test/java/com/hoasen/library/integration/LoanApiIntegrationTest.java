package com.hoasen.library.integration;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Integration tests: the whole stack from the HTTP layer down to Postgres.
 *
 * Where the unit tests put a stub under the service, this runs the real
 * controller, the real service, JPA and Flyway against the database the CI
 * lane starts. It is the bottom-up step from Bai 8: the modules were proven
 * on their own first, this proves them wired together.
 *
 * The seed data in V2__seed_data.sql is what each case relies on, so a change
 * there is a change to these expectations.
 */
@SpringBootTest
@AutoConfigureMockMvc
class LoanApiIntegrationTest {

    @Autowired
    private MockMvc mvc;

    // --- authentication ---

    @Test
    @DisplayName("a known member signs in and gets their record back")
    void loginReturnsTheMember() throws Exception {
        mvc.perform(post("/api/auth/login")
                        .contentType("application/json")
                        .content("{\"memberId\":\"SV001\",\"password\":\"123456\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.memberId").value("SV001"))
                .andExpect(jsonPath("$.type").value("STUDENT"));
    }

    @Test
    @DisplayName("a wrong password is rejected without saying which half was wrong")
    void wrongPasswordIsUnauthorized() throws Exception {
        mvc.perform(post("/api/auth/login")
                        .contentType("application/json")
                        .content("{\"memberId\":\"SV001\",\"password\":\"nope\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("an unknown member gets the same answer as a wrong password")
    void unknownMemberIsUnauthorized() throws Exception {
        mvc.perform(post("/api/auth/login")
                        .contentType("application/json")
                        .content("{\"memberId\":\"SV999\",\"password\":\"123456\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("an empty member id fails validation before any lookup")
    void blankMemberIdIsRejected() throws Exception {
        mvc.perform(post("/api/auth/login")
                        .contentType("application/json")
                        .content("{\"memberId\":\"\",\"password\":\"123456\"}"))
                .andExpect(status().isBadRequest());
    }

    // --- the catalogue. Proves Flyway ran both migrations. ---

    @Test
    @DisplayName("the catalogue comes back seeded")
    void catalogueIsSeeded() throws Exception {
        mvc.perform(get("/api/books"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(6))
                .andExpect(jsonPath("$[0].bookId").value("B001"));
    }

    // --- borrowing rules through HTTP ---

    @Test
    @DisplayName("a student at the three book limit is refused with the reason")
    void memberAtTheLimitIsRefused() throws Exception {
        mvc.perform(get("/api/loans/can-borrow")
                        .param("bookId", "B001")
                        .param("memberId", "SV002"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(false))
                .andExpect(jsonPath("$.reason").value("Da muon toi da 3 quyen"));
    }

    @Test
    @DisplayName("a member owing more than the limit is refused")
    void memberInDebtIsRefused() throws Exception {
        mvc.perform(get("/api/loans/can-borrow")
                        .param("bookId", "B001")
                        .param("memberId", "SV003"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(false));
    }

    @Test
    @DisplayName("a locked account is refused")
    void lockedAccountIsRefused() throws Exception {
        mvc.perform(get("/api/loans/can-borrow")
                        .param("bookId", "B001")
                        .param("memberId", "SV009"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(false))
                .andExpect(jsonPath("$.reason").value("Tai khoan dang bi khoa"));
    }

    @Test
    @DisplayName("a member in good standing may borrow")
    void memberInGoodStandingMayBorrow() throws Exception {
        mvc.perform(get("/api/loans/can-borrow")
                        .param("bookId", "B001")
                        .param("memberId", "SV001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(true));
    }

    @Test
    @DisplayName("an unknown member is reported rather than assumed")
    void unknownMemberIsReported() throws Exception {
        mvc.perform(get("/api/loans/can-borrow")
                        .param("bookId", "B001")
                        .param("memberId", "SV999"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(false));
    }

    // --- renewal ---

    @Test
    @DisplayName("a loan that has used both renewals is refused")
    void loanOutOfRenewalsIsRefused() throws Exception {
        mvc.perform(post("/api/loans/L002/renew"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.reason").value("Da gia han du 2 lan"));
    }

    @Test
    @DisplayName("a reserved title cannot be renewed")
    void reservedTitleIsRefused() throws Exception {
        mvc.perform(post("/api/loans/L003/renew"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.reason").value("Co nguoi dat truoc quyen nay"));
    }

    @Test
    @DisplayName("renewing a loan that does not exist is a 404")
    void unknownLoanIsNotFound() throws Exception {
        mvc.perform(post("/api/loans/L999/renew"))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("a member's loans come back with the book titles joined in")
    void loansCarryTheBookTitle() throws Exception {
        mvc.perform(get("/api/loans").param("memberId", "SV002"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].bookTitle").isNotEmpty());
    }

    // --- fees. The lecturer case documents the open bug. ---

    @Test
    @DisplayName("a student is charged the full tiered fee")
    void studentPaysFullPrice() throws Exception {
        // 7 x 5000 + 3 x 10000
        mvc.perform(get("/api/fees/late")
                        .param("daysLate", "10")
                        .param("memberId", "SV001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fee").value(65000.0));
    }

    @Test
    @DisplayName("a book kept past thirty days is billed as lost")
    void lostBookIsBilledAtTheFlatRate() throws Exception {
        mvc.perform(get("/api/fees/late")
                        .param("daysLate", "40")
                        .param("memberId", "SV001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fee").value(200000.0));
    }

    @Test
    @DisplayName("the fee for an unknown member is a 404, not a zero")
    void unknownMemberHasNoFee() throws Exception {
        mvc.perform(get("/api/fees/late")
                        .param("daysLate", "10")
                        .param("memberId", "SV999"))
                .andExpect(status().isNotFound());
    }
}
