package com.hoasen.library.api;

import com.hoasen.library.api.dto.FeeResponse;
import com.hoasen.library.model.Member;
import com.hoasen.library.repository.jpa.MemberJpaRepository;
import com.hoasen.library.service.FeeCalculator;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/fees")
@Tag(name = "Phi tra tre", description = "Tinh phi khi tra sach muon")
public class FeeController {

    private final FeeCalculator calculator;
    private final MemberJpaRepository members;

    public FeeController(FeeCalculator calculator, MemberJpaRepository members) {
        this.calculator = calculator;
        this.members = members;
    }

    /** BR-01 den BR-05. Tinh phi tra tre cho mot thanh vien. */
    @Operation(
            summary = "Tinh phi tra tre",
            description = """
                    Ap dung BR-01 den BR-05.

                    Tuan dau 5.000d mot ngay, tu ngay thu 8 la 10.000d, tran
                    150.000d. Qua 30 ngay tinh mat sach, 200.000d, va khoan
                    nay khong bi tran.

                    BR-04 noi giang vien duoc giam mot nua. **Hien tai dieu
                    nay chua dung**: goi voi GV001 va 10 ngay se ra 65.000d
                    thay vi 32.500d. Xem phieu loi trong Jira.
                    """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Tinh duoc"),
            @ApiResponse(responseCode = "404", description = "Khong co thanh vien nay")
    })
    @GetMapping("/late")
    public ResponseEntity<FeeResponse> lateFee(
            @Parameter(description = "So ngay tre. So am hoac 0 thi khong mat phi.", example = "10")
            @RequestParam int daysLate,
            @Parameter(description = "Ma thanh vien", example = "GV001")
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
