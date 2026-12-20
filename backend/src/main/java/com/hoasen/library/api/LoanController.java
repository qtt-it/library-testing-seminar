package com.hoasen.library.api;

import com.hoasen.library.api.dto.ActionResult;
import com.hoasen.library.api.dto.LoanResponse;
import com.hoasen.library.application.LoanApplicationService;
import com.hoasen.library.application.LoanOperation;
import com.hoasen.library.application.LoanSummary;
import com.hoasen.library.i18n.ApiMessages;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** HTTP adapter for loan commands. Workflow and persistence coordination live in application. */
@RestController
@RequestMapping("/api/loans")
@Tag(name = "Phieu muon", description = "Muon sach, gia han, xem phieu dang muon")
public class LoanController {

  private final LoanApplicationService loanUseCases;
  private final ApiMessages messages;

  public LoanController(LoanApplicationService loanUseCases, ApiMessages messages) {
    this.loanUseCases = loanUseCases;
    this.messages = messages;
  }

  /** Danh sach phieu muon cua mot thanh vien. */
  @Operation(
      summary = "Phieu dang muon cua mot thanh vien",
      description = "Tra ve danh sach rong neu thanh vien khong ton tai, " + "chu khong bao loi.")
  @GetMapping
  public List<LoanResponse> byMember(
      @Parameter(description = "Ma thanh vien, vi du SV002", example = "SV002") @RequestParam
          String memberId) {
    return loanUseCases.findForMember(memberId).stream().map(this::toResponse).toList();
  }

  /** BR-06, BR-07. Hoi xem co muon duoc khong, khong ghi gi xuong CSDL. */
  @Operation(
      summary = "Kiem tra co muon duoc khong",
      description =
          """
                    Ap dung BR-06 va BR-07. Khong ghi gi xuong CSDL, nen goi
                    bao nhieu lan cung duoc.

                    Thu tu kiem: tai khoan bi khoa, sach con ban, no phi,
                    roi moi den han muc. Dung o dieu kien nao thi bao ly do
                    cua dieu kien do.
                    """)
  @ApiResponses(
      @ApiResponse(
          responseCode = "200",
          description = "ok=true neu muon duoc, nguoc lai reason noi ro vi sao"))
  @GetMapping("/can-borrow")
  public ActionResult canBorrow(
      @Parameter(description = "Ma sach", example = "B001") @RequestParam String bookId,
      @Parameter(description = "Ma thanh vien", example = "SV001") @RequestParam String memberId,
      @RequestHeader(value = HttpHeaders.ACCEPT_LANGUAGE, required = false) String language) {
    return toActionResult(loanUseCases.canBorrow(bookId, memberId), language);
  }

  /** Muon sach. */
  @Operation(
      summary = "Muon mot quyen sach",
      description =
          "Tao phieu muon 14 ngay, tru mot ban khoi kho va "
              + "tang so sach dang muon cua thanh vien. Ca ba buoc nam "
              + "trong mot giao dich.")
  @ApiResponses({
    @ApiResponse(responseCode = "200", description = "Muon duoc"),
    @ApiResponse(responseCode = "400", description = "Mot quy tac nghiep vu chan lai"),
    @ApiResponse(responseCode = "404", description = "Khong co thanh vien nay")
  })
  @PostMapping("/borrow")
  public ResponseEntity<ActionResult> borrow(
      @RequestParam String bookId,
      @RequestParam String memberId,
      @RequestHeader(value = HttpHeaders.ACCEPT_LANGUAGE, required = false) String language) {
    return commandResponse(loanUseCases.borrow(bookId, memberId), language);
  }

  /** BR-08, BR-09, BR-10. Gia han them mot tuan. */
  @Operation(
      summary = "Gia han them mot tuan",
      description =
          """
                    Ap dung BR-08, BR-09 va BR-10.

                    Phieu da qua han se bi chuyen sang trang thai OVERDUE va
                    luu lai, ngay ca khi lan gia han nay bi tu choi.
                    """)
  @ApiResponses({
    @ApiResponse(responseCode = "200", description = "Gia han duoc, han tra lui them 7 ngay"),
    @ApiResponse(
        responseCode = "400",
        description = "Het luot, sach co nguoi dat, hoac da qua han"),
    @ApiResponse(responseCode = "404", description = "Khong co phieu nay")
  })
  @PostMapping("/{loanId}/renew")
  public ResponseEntity<ActionResult> renew(
      @PathVariable String loanId,
      @Parameter(description = "So ngay gia han, tu 1 den 7", example = "7")
          @RequestParam(defaultValue = "7")
          int days,
      @RequestHeader(value = HttpHeaders.ACCEPT_LANGUAGE, required = false) String language) {
    return commandResponse(loanUseCases.renew(loanId, days), language);
  }

  /**
   * Hoan tat mot phieu muon. Khong xoa ban ghi de thanh vien van xem duoc lich su; DELETE o day la
   * "soft delete" cua phieu dang muon.
   */
  @Operation(
      summary = "Tra sach",
      description =
          "Chuyen phieu sang RETURNED, cong lai mot ban vao kho va giam so sach dang muon. "
              + "Lich su phieu van duoc giu lai.")
  @ApiResponses({
    @ApiResponse(responseCode = "200", description = "Tra sach thanh cong"),
    @ApiResponse(responseCode = "400", description = "Phieu da tra hoac khong the tra"),
    @ApiResponse(responseCode = "404", description = "Khong co phieu nay")
  })
  @DeleteMapping("/{loanId}")
  public ResponseEntity<ActionResult> returnBook(
      @PathVariable String loanId,
      @RequestHeader(value = HttpHeaders.ACCEPT_LANGUAGE, required = false) String language) {
    return commandResponse(loanUseCases.returnBook(loanId), language);
  }

  private ResponseEntity<ActionResult> commandResponse(LoanOperation operation, String language) {
    ActionResult result = toActionResult(operation, language);
    return switch (operation.status()) {
      case OK -> ResponseEntity.ok(result);
      case BAD_REQUEST -> ResponseEntity.badRequest().body(result);
      case NOT_FOUND -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(result);
    };
  }

  private ActionResult toActionResult(LoanOperation operation, String language) {
    if (operation.status() == LoanOperation.Status.OK) {
      return operation.addedDays() == null
          ? ActionResult.allowed()
          : ActionResult.renewed(operation.addedDays(), operation.dueDate());
    }
    return ActionResult.refused(
        messages.get(operation.messageKey(), language, operation.messageArguments()));
  }

  private LoanResponse toResponse(LoanSummary loan) {
    return new LoanResponse(
        loan.loanId(),
        loan.bookId(),
        loan.bookTitle(),
        loan.memberId(),
        loan.borrowDate(),
        loan.dueDate(),
        loan.renewCount(),
        loan.status(),
        loan.daysLate(),
        loan.estimatedLateFee());
  }
}
