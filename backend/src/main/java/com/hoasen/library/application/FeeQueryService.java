package com.hoasen.library.application;

import com.hoasen.library.application.port.MemberStore;
import com.hoasen.library.service.FeeCalculator;
import java.util.Optional;
import org.springframework.stereotype.Service;

/** Read-only fee use case; fee policy itself lives in the domain calculator. */
@Service
public class FeeQueryService {

  private final FeeCalculator calculator;
  private final MemberStore members;

  public FeeQueryService(FeeCalculator calculator, MemberStore members) {
    this.calculator = calculator;
    this.members = members;
  }

  public Optional<FeeQuote> quote(String memberId, int daysLate) {
    var member = members.findById(memberId);
    if (member == null) {
      return Optional.empty();
    }
    return Optional.of(
        new FeeQuote(
            daysLate, member.getType().name(), calculator.calculateLateFee(daysLate, member)));
  }
}
