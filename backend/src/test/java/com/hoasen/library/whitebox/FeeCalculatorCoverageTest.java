package com.hoasen.library.whitebox;

import com.hoasen.library.model.Member;
import com.hoasen.library.model.MemberType;
import com.hoasen.library.service.FeeCalculator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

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
}
