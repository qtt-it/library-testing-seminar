package com.hoasen.library.repository.jpa;

import com.hoasen.library.model.Loan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LoanJpaRepository extends JpaRepository<Loan, String> {

    List<Loan> findByMemberId(String memberId);
}
