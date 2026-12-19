package com.hoasen.library.whitebox;

import com.hoasen.library.model.Member;
import com.hoasen.library.model.MemberType;
import com.hoasen.library.service.FeeCalculator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * White box tests for calculateLateFee().
 * Cases derived from the control flow graph, aiming at statement coverage.
 */
public class FeeCalculatorCoverageTest {

    private FeeCalculator calculator;
    private Member student;

    @BeforeEach
    void setUp() {
        calculator = new FeeCalculator();
        student = new Member("SV001", "Nguyen Van A", MemberType.STUDENT);
    }

    // WB-01: node 2 true branch
    @Test
    void returnedOnTimeCostsNothing() {
        assertEquals(0, calculator.calculateLateFee(0, student));
    }

    // WB-02: node 4 true branch
    @Test
    void overThirtyDaysCountsAsLostBook() {
        assertEquals(200000, calculator.calculateLateFee(40, student));
    }

    // WB-03: node 6 true branch
    @Test
    void firstWeekChargesFiveThousandPerDay() {
        // 5 days x 5000
        assertEquals(25000, calculator.calculateLateFee(5, student));
    }

    // WB-04: node 6 false branch
    @Test
    void afterFirstWeekChargesHigherRate() {
        // 7 x 5000 + 8 x 10000
        assertEquals(115000, calculator.calculateLateFee(15, student));
    }

    // WB-05: node 9, the cap. 25 days would be 7 x 5000 + 18 x 10000 = 215000,
    // over the 150000 cap, so the cap is what comes back.
    @Test
    void feeNeverGoesOverTheCap() {
        assertEquals(FeeCalculator.FEE_CAP, calculator.calculateLateFee(25, student));
    }

    // WB-06: node 8, a null member. The screen never passes null, but the
    // method guards for it, and an unreached guard is an unreached branch.
    @Test
    void nullMemberIsTreatedAsFullPrice() {
        assertEquals(25000, calculator.calculateLateFee(5, null));
    }

    // WB-07: node 8 taken. This is the branch BR-04 is supposed to reach.
    //
    // IT FAILS, and that is the finding. Line 51 compares the member against
    // LIBRARIAN while the comment above it says lecturers pay half, so a
    // lecturer is charged in full and a librarian gets the discount nobody
    // wrote a rule for. The test is kept red until the fix lands; see the bug
    // ticket. Written as two assertions so the report says which half is wrong.
    @Test
    void lecturerPaysHalf() {
        Member lecturer = new Member("GV001", "Nguyen Van An", MemberType.LECTURER);
        Member librarian = new Member("TT001", "Vo Thi Lan", MemberType.LIBRARIAN);

        // 10 days at full price is 7 x 5000 + 3 x 10000 = 65000
        assertEquals(32500, calculator.calculateLateFee(10, lecturer),
                "BR-04 says a lecturer pays half");

        assertEquals(65000, calculator.calculateLateFee(10, librarian),
                "no rule gives a librarian a discount");
    }

    // Boundary values around the two thresholds, 7 and 30. Each pair is the
    // last value on one side and the first on the other, which is where an
    // off-by-one in the comparison would show.
    @Test
    void boundaryAroundTheFirstWeek() {
        assertEquals(30000, calculator.calculateLateFee(6, student));
        assertEquals(35000, calculator.calculateLateFee(7, student));
        assertEquals(45000, calculator.calculateLateFee(8, student));
    }

    @Test
    void boundaryAroundTheLostBookLimit() {
        // 30 days is still a late fee, capped
        assertEquals(FeeCalculator.FEE_CAP, calculator.calculateLateFee(30, student));
        // 31 days is a lost book
        assertEquals(FeeCalculator.LOST_BOOK_FEE, calculator.calculateLateFee(31, student));
    }

    @Test
    void negativeDaysCostNothing() {
        assertEquals(0, calculator.calculateLateFee(-3, student));
    }

    // The lost book fee is deliberately above the cap: losing a book has to
    // cost more than keeping it late. A refactor that applied the cap to every
    // path would break that and this catches it.
    @Test
    void losingABookCostsMoreThanTheCap() {
        assertTrue(FeeCalculator.LOST_BOOK_FEE > FeeCalculator.FEE_CAP);
    }
}
