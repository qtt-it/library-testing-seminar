package com.hoasen.library.blackbox;

import com.hoasen.library.model.Book;
import com.hoasen.library.model.Member;
import com.hoasen.library.model.MemberType;
import com.hoasen.library.service.LoanService;
import com.hoasen.library.stub.FakeBookRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Black box tests for canBorrow(), designed from a decision table.
 *
 * Four conditions decide the outcome, so the full table is 2^4 = 16 rows.
 * It collapses to the cases below because the method returns on the first
 * condition that fails: once an account is locked, nothing after it is read.
 *
 *   C1 account locked
 *   C2 copies available
 *   C3 unpaid fee over the limit
 *   C4 borrow count at the limit
 *
 * The repository is a stub, so no database is involved and each case sets up
 * exactly the state it needs.
 */
public class CanBorrowDecisionTableTest {

    private LoanService service;
    private FakeBookRepository books;

    @BeforeEach
    void setUp() {
        books = new FakeBookRepository();
        books.add(new Book("B001", "The Art of Software Testing", 3));
        books.add(new Book("B003", "Test Driven Development", 0));

        service = new LoanService(books);
    }

    private Member student() {
        return new Member("SV001", "Nguyen Van A", MemberType.STUDENT);
    }

    private Member lecturer() {
        return new Member("GV001", "Nguyen Van An", MemberType.LECTURER);
    }

    // --- R1, everything in order ---

    @Test
    @DisplayName("R1 a student with no debt and no books may borrow")
    void studentWithNothingOutstandingMayBorrow() {
        assertTrue(service.canBorrow("B001", student()));
    }

    // --- R2, no member ---

    @Test
    @DisplayName("R2 a missing member may not borrow")
    void nullMemberIsRefused() {
        assertFalse(service.canBorrow("B001", null));
    }

    // --- R3, locked account. Checked before anything else. ---

    @Test
    @DisplayName("R3 a locked account is refused even when all else is fine")
    void lockedAccountIsRefused() {
        Member m = student();
        m.setLocked(true);
        assertFalse(service.canBorrow("B001", m));
    }

    // --- R4, nothing on the shelf ---

    @Test
    @DisplayName("R4 a title with no copies left is refused")
    void bookWithNoCopiesIsRefused() {
        assertFalse(service.canBorrow("B003", student()));
    }

    @Test
    @DisplayName("R5 a title the library does not hold is refused")
    void unknownBookIsRefused() {
        assertFalse(service.canBorrow("B999", student()));
    }

    // --- R6, unpaid fees. Boundary is 50000, refused only ABOVE it. ---

    @ParameterizedTest(name = "unpaid {0} -> may borrow {1}")
    @CsvSource({
            "0,     true",
            "49999, true",
            "50000, true",   // exactly at the limit is still allowed
            "50001, false",  // one dong over is not
            "60000, false"
    })
    void unpaidFeeBoundary(double unpaid, boolean expected) {
        Member m = student();
        m.setUnpaidFee(unpaid);
        assertTrue(expected == service.canBorrow("B001", m),
                "unpaid fee " + unpaid);
    }

    // --- R7, borrow limit. Students 3, everyone else 10. ---

    @ParameterizedTest(name = "student holding {0} -> may borrow {1}")
    @CsvSource({
            "0, true",
            "2, true",
            "3, false",  // at the limit, refused
            "4, false"
    })
    void studentBorrowLimit(int holding, boolean expected) {
        Member m = student();
        m.setBorrowedCount(holding);
        assertTrue(expected == service.canBorrow("B001", m));
    }

    @ParameterizedTest(name = "lecturer holding {0} -> may borrow {1}")
    @CsvSource({
            "3,  true",   // where a student would already be refused
            "9,  true",
            "10, false",
            "11, false"
    })
    void lecturerBorrowLimit(int holding, boolean expected) {
        Member m = lecturer();
        m.setBorrowedCount(holding);
        assertTrue(expected == service.canBorrow("B001", m));
    }

    // --- R8, two conditions failing at once ---

    @Test
    @DisplayName("R8 a locked account with debt is still refused once, not twice")
    void lockedAndInDebtIsRefused() {
        Member m = student();
        m.setLocked(true);
        m.setUnpaidFee(90000);
        assertFalse(service.canBorrow("B001", m));
    }
}
