package com.hoasen.library.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "member")
public class Member {

  @Id
  @Column(name = "member_id")
  private String memberId;

  @Column(name = "full_name")
  private String fullName;

  @Column(name = "username")
  private String username;

  @Column(name = "email")
  private String email;

  @Enumerated(EnumType.STRING)
  private MemberType type;

  private String password;

  @Column(name = "borrowed_count")
  private int borrowedCount;

  @Column(name = "unpaid_fee")
  private double unpaidFee;

  private boolean locked;

  protected Member() {}

  public Member(String memberId, String fullName, MemberType type) {
    this.memberId = memberId;
    this.fullName = fullName;
    this.type = type;
    this.borrowedCount = 0;
    this.unpaidFee = 0;
    this.locked = false;
  }

  public String getMemberId() {
    return memberId;
  }

  public String getFullName() {
    return fullName;
  }

  public String getUsername() {
    return username;
  }

  public void setUsername(String username) {
    this.username = username;
  }

  public String getEmail() {
    return email;
  }

  public void setEmail(String email) {
    this.email = email;
  }

  public MemberType getType() {
    return type;
  }

  public String getPassword() {
    return password;
  }

  public void setPassword(String password) {
    this.password = password;
  }

  public int getBorrowedCount() {
    return borrowedCount;
  }

  public void setBorrowedCount(int n) {
    this.borrowedCount = n;
  }

  public double getUnpaidFee() {
    return unpaidFee;
  }

  public void setUnpaidFee(double fee) {
    this.unpaidFee = fee;
  }

  public boolean isLocked() {
    return locked;
  }

  public void setLocked(boolean locked) {
    this.locked = locked;
  }
}
