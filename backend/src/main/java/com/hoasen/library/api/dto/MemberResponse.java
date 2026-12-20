package com.hoasen.library.api.dto;

import com.hoasen.library.model.Member;

public record MemberResponse(
    String memberId,
    String fullName,
    String username,
    String email,
    String type,
    int borrowedCount,
    double unpaidFee,
    boolean locked) {

  public static MemberResponse of(Member m) {
    return new MemberResponse(
        m.getMemberId(),
        m.getFullName(),
        m.getUsername(),
        m.getEmail(),
        m.getType().name(),
        m.getBorrowedCount(),
        m.getUnpaidFee(),
        m.isLocked());
  }
}
