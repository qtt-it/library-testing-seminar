package com.hoasen.library.repository;

import com.hoasen.library.application.port.LoanStore;
import com.hoasen.library.model.Loan;
import com.hoasen.library.repository.jpa.LoanJpaRepository;
import java.util.List;
import org.springframework.stereotype.Repository;

/** JPA implementation of the loan-record port. */
@Repository
public class DatabaseLoanRepository implements LoanStore {

  private final LoanJpaRepository jpa;

  public DatabaseLoanRepository(LoanJpaRepository jpa) {
    this.jpa = jpa;
  }

  @Override
  public Loan findById(String loanId) {
    return jpa.findById(loanId).orElse(null);
  }

  @Override
  public List<Loan> findByMemberId(String memberId) {
    return jpa.findByMemberId(memberId);
  }

  @Override
  public Loan save(Loan loan) {
    return jpa.save(loan);
  }
}
