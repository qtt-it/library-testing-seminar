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
    @GetMapping
    public List<LoanResponse> byMember(@RequestParam String memberId) {

        List<LoanResponse> out = new ArrayList<>();

        for (Loan loan : loans.findByMemberId(memberId)) {
            Book book = books.findById(loan.getBookId()).orElse(null);
            String title = book == null ? "" : book.getTitle();
            out.add(LoanResponse.of(loan, title));
        }

        return out;
    }

    /** BR-06, BR-07. Hoi xem co muon duoc khong, khong ghi gi xuong CSDL. */
    @GetMapping("/can-borrow")
    public ActionResult canBorrow(@RequestParam String bookId,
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
