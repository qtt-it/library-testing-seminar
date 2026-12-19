package com.hoasen.library.model;

public class Member {

    private String memberId;
    private String fullName;
    private MemberType type;
    private int borrowedCount;
    private double unpaidFee;
    private boolean locked;

    public Member(String memberId, String fullName, MemberType type) {
        this.memberId = memberId;
        this.fullName = fullName;
        this.type = type;
        this.borrowedCount = 0;
        this.unpaidFee = 0;
        this.locked = false;
    }

    public String getMemberId() { return memberId; }
    public String getFullName() { return fullName; }
    public MemberType getType() { return type; }

    public int getBorrowedCount() { return borrowedCount; }
    public void setBorrowedCount(int n) { this.borrowedCount = n; }

    public double getUnpaidFee() { return unpaidFee; }
    public void setUnpaidFee(double fee) { this.unpaidFee = fee; }

    public boolean isLocked() { return locked; }
    public void setLocked(boolean locked) { this.locked = locked; }
}
