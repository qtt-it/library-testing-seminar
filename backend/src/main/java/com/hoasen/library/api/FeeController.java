package com.hoasen.library.api;

import com.hoasen.library.api.dto.FeeResponse;
import com.hoasen.library.model.Member;
import com.hoasen.library.repository.jpa.MemberJpaRepository;
import com.hoasen.library.service.FeeCalculator;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/fees")
public class FeeController {

    private final FeeCalculator calculator;
    private final MemberJpaRepository members;

    public FeeController(FeeCalculator calculator, MemberJpaRepository members) {
        this.calculator = calculator;
        this.members = members;
    }

    /** BR-01 den BR-05. Tinh phi tra tre cho mot thanh vien. */
    @GetMapping("/late")
    public ResponseEntity<FeeResponse> lateFee(@RequestParam int daysLate,
                                               @RequestParam String memberId) {

        Member member = members.findById(memberId).orElse(null);
        if (member == null) {
            return ResponseEntity.notFound().build();
        }

        double fee = calculator.calculateLateFee(daysLate, member);

        return ResponseEntity.ok(
                new FeeResponse(daysLate, member.getType().name(), fee));
    }
}
