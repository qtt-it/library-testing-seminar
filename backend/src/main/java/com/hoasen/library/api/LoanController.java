package com.hoasen.library.api;

import com.hoasen.library.api.dto.ActionResult;
import com.hoasen.library.api.dto.LoanResponse;
import com.hoasen.library.model.Book;
import com.hoasen.library.model.Loan;
import com.hoasen.library.model.LoanStatus;
import com.hoasen.library.model.Member;
import com.hoasen.library.repository.jpa.BookJpaRepository;
import com.hoasen.library.repository.jpa.LoanJpaRepository;
import com.hoasen.library.repository.jpa.MemberJpaRepository;
import com.hoasen.library.service.LoanService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/loans")
@Tag(name = "Phieu muon", description = "Muon sach, gia han, xem phieu dang muon")
public class LoanController {

    private final LoanService loanService;
    private final LoanJpaRepository loans;
    private final BookJpaRepository books;
    private final MemberJpaRepository members;

    public LoanController(LoanService loanService,
                          LoanJpaRepository loans,
                          BookJpaRepository books,
                          MemberJpaRepository members) {
        this.loanService = loanService;
        this.loans = loans;
        this.books = books;
        this.members = members;
    }

    /** Danh sach phieu muon cua mot thanh vien. */
    @Operation(
            summary = "Phieu dang muon cua mot thanh vien",
            description = "Tra ve danh sach rong neu thanh vien khong ton tai, "
                    + "chu khong bao loi.")
    @GetMapping
    public List<LoanResponse> byMember(
            @Parameter(description = "Ma thanh vien, vi du SV002", example = "SV002")
            @RequestParam String memberId) {

        List<LoanResponse> out = new ArrayList<>();

        for (Loan loan : loans.findByMemberId(memberId)) {
            Book book = books.findById(loan.getBookId()).orElse(null);
            String title = book == null ? "" : book.getTitle();
            out.add(LoanResponse.of(loan, title));
        }

        return out;
    }

    /** BR-06, BR-07. Hoi xem co muon duoc khong, khong ghi gi xuong CSDL. */
    @Operation(
            summary = "Kiem tra co muon duoc khong",
            description = """
                    Ap dung BR-06 va BR-07. Khong ghi gi xuong CSDL, nen goi
                    bao nhieu lan cung duoc.

                    Thu tu kiem: tai khoan bi khoa, sach con ban, no phi,
                    roi moi den han muc. Dung o dieu kien nao thi bao ly do
                    cua dieu kien do.
                    """)
    @ApiResponses(@ApiResponse(responseCode = "200",
            description = "ok=true neu muon duoc, nguoc lai reason noi ro vi sao"))
    @GetMapping("/can-borrow")
    public ActionResult canBorrow(
            @Parameter(description = "Ma sach", example = "B001")
            @RequestParam String bookId,
            @Parameter(description = "Ma thanh vien", example = "SV001")
            @RequestParam String memberId) {

        Member member = members.findById(memberId).orElse(null);
        if (member == null) {
            return ActionResult.refused("Khong tim thay thanh vien");
        }

        boolean allowed = loanService.canBorrow(bookId, member);
        if (allowed) {
            return ActionResult.allowed();
        }

        return ActionResult.refused(explainRefusal(bookId, member));
    }

    /** Muon sach. */
    @Operation(
            summary = "Muon mot quyen sach",
            description = "Tao phieu muon 14 ngay, tru mot ban khoi kho va "
                    + "tang so sach dang muon cua thanh vien. Ca ba buoc nam "
                    + "trong mot giao dich.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Muon duoc"),
            @ApiResponse(responseCode = "400", description = "Mot quy tac nghiep vu chan lai"),
            @ApiResponse(responseCode = "404", description = "Khong co thanh vien nay")
    })
    @PostMapping("/borrow")
    @Transactional
    public ResponseEntity<ActionResult> borrow(@RequestParam String bookId,
                                               @RequestParam String memberId) {

        Member member = members.findById(memberId).orElse(null);
        if (member == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ActionResult.refused("Khong tim thay thanh vien"));
        }

        if (!loanService.canBorrow(bookId, member)) {
            return ResponseEntity.badRequest()
                    .body(ActionResult.refused(explainRefusal(bookId, member)));
        }

        Book book = books.findById(bookId).orElseThrow();

        LocalDate today = LocalDate.now();
        Loan loan = new Loan(nextLoanId(), bookId, memberId, today, today.plusDays(14));
        loans.save(loan);

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        books.save(book);

        member.setBorrowedCount(member.getBorrowedCount() + 1);
        members.save(member);

        return ResponseEntity.ok(ActionResult.allowed());
    }

    /** BR-08, BR-09, BR-10. Gia han them mot tuan. */
    @Operation(
            summary = "Gia han them mot tuan",
            description = """
                    Ap dung BR-08, BR-09 va BR-10.

                    Phieu da qua han se bi chuyen sang trang thai OVERDUE va
                    luu lai, ngay ca khi lan gia han nay bi tu choi.
                    """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Gia han duoc, han tra lui them 7 ngay"),
            @ApiResponse(responseCode = "400", description = "Het luot, sach co nguoi dat, hoac da qua han"),
            @ApiResponse(responseCode = "404", description = "Khong co phieu nay")
    })
    @PostMapping("/{loanId}/renew")
    @Transactional
    public ResponseEntity<ActionResult> renew(@PathVariable String loanId) {

        Loan loan = loans.findById(loanId).orElse(null);
        if (loan == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ActionResult.refused("Khong tim thay phieu muon"));
        }

        LoanStatus before = loan.getStatus();
        int renewsBefore = loan.getRenewCount();

        boolean done = loanService.renewLoan(loan, LocalDate.now());

        // renewLoan co the doi trang thai sang OVERDUE, phai luu lai
        loans.save(loan);

        if (done) {
            return ResponseEntity.ok(ActionResult.allowed());
        }

        return ResponseEntity.badRequest()
                .body(ActionResult.refused(explainRenewRefusal(loan, before, renewsBefore)));
    }

    /* --- cac ham giai thich ly do, chi dung cho thong bao tren man hinh --- */

    private String explainRefusal(String bookId, Member member) {

        if (member.isLocked()) {
            return "Tai khoan dang bi khoa";
        }

        Book book = books.findById(bookId).orElse(null);
        if (book == null || book.getAvailableCopies() <= 0) {
            return "Sach da het ban";
        }

        if (member.getUnpaidFee() > LoanService.MAX_UNPAID_FEE) {
            return "No phi qua 50.000d, can thanh toan truoc";
        }

        int limit = member.getType() == com.hoasen.library.model.MemberType.STUDENT
                ? LoanService.STUDENT_LIMIT
                : LoanService.LECTURER_LIMIT;

        return "Da muon toi da " + limit + " quyen";
    }

    private String explainRenewRefusal(Loan loan, LoanStatus before, int renewsBefore) {

        if (before != LoanStatus.BORROWED) {
            return "Phieu nay khong con hieu luc";
        }

        if (loan.getStatus() == LoanStatus.OVERDUE) {
            return "Da qua han, phai tra sach truoc";
        }

        if (renewsBefore >= LoanService.MAX_RENEWALS) {
            return "Da gia han du " + LoanService.MAX_RENEWALS + " lan";
        }

        return "Co nguoi dat truoc quyen nay";
    }

    private String nextLoanId() {
        return "L" + System.currentTimeMillis();
    }
}
