package com.hoasen.library.application.port;

import com.hoasen.library.model.Loan;
import java.util.List;

/** Outbound port for persisting loan records. */
public interface LoanStore {

  Loan findById(String loanId);

  List<Loan> findByMemberId(String memberId);

  Loan save(Loan loan);
}
