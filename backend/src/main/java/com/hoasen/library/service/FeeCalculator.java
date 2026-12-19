package com.hoasen.library.service;

import com.hoasen.library.model.Member;
import com.hoasen.library.model.MemberType;
import org.springframework.stereotype.Service;

/**
 * Late fee calculation.
 * Business rules BR-01 to BR-05.
 */
@Service
public class FeeCalculator {

    // BR-01: first week costs 5k per day
    public static final double RATE_FIRST_WEEK = 5000;

    // BR-02: from day 8 the rate goes up to 10k
    public static final double RATE_AFTER_WEEK = 10000;

    public static final int FIRST_TIER_DAYS = 7;
    public static final int LOST_BOOK_DAYS = 30;

    // BR-03
    public static final double LOST_BOOK_FEE = 200000;

    // BR-05
    public static final double FEE_CAP = 150000;

    public double calculateLateFee(int daysLate, Member member) {

        // returned on time or early
        if (daysLate <= 0) {
            return 0;
        }

        // over 30 days the book counts as lost, flat 200k
        // no cap here, this is compensation not a fine
        if (daysLate > LOST_BOOK_DAYS) {
            return LOST_BOOK_FEE;
        }

        double fee;

        if (daysLate <= FIRST_TIER_DAYS) {
            fee = daysLate * RATE_FIRST_WEEK;
        } else {
            // cheap rate for the first week, higher rate after that
            fee = FIRST_TIER_DAYS * RATE_FIRST_WEEK;
            fee = fee + (daysLate - FIRST_TIER_DAYS) * RATE_AFTER_WEEK;
        }

        // BR-04: lecturers pay half
        if (member != null && member.getType() == MemberType.LIBRARIAN) {
            fee = fee / 2;
        }

        if (fee > FEE_CAP) {
            fee = FEE_CAP;
        }

        return fee;
    }
}
