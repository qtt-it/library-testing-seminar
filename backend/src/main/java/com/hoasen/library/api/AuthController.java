package com.hoasen.library.api;

import com.hoasen.library.api.dto.ApiError;
import com.hoasen.library.api.dto.LoginRequest;
import com.hoasen.library.api.dto.MemberResponse;
import com.hoasen.library.api.dto.RegisterRequest;
import com.hoasen.library.application.AuthApplicationService;
import com.hoasen.library.application.AuthCredentials;
import com.hoasen.library.application.RegistrationData;
import com.hoasen.library.application.RegistrationOutcome;
import com.hoasen.library.i18n.ApiMessages;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Dang nhap", description = "Xac thuc thanh vien")
public class AuthController {

  private final AuthApplicationService auth;
  private final ApiMessages messages;

  public AuthController(AuthApplicationService auth, ApiMessages messages) {
    this.auth = auth;
    this.messages = messages;
  }

  @Operation(
      summary = "Dang nhap bang ma thanh vien",
      description =
          "Ma thanh vien khong phan biet hoa thuong. "
              + "Sai ma va sai mat khau tra ve cung mot ma loi, de "
              + "khong lo thanh vien nao co that.")
  @ApiResponses({
    @ApiResponse(responseCode = "200", description = "Dang nhap duoc"),
    @ApiResponse(responseCode = "400", description = "Bo trong ma hoac mat khau"),
    @ApiResponse(responseCode = "401", description = "Sai ma hoac sai mat khau")
  })
  @PostMapping("/login")
  public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {

    return auth.authenticate(new AuthCredentials(req.identifier(), req.password()))
        .<ResponseEntity<?>>map(member -> ResponseEntity.ok(MemberResponse.of(member)))
        .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
  }

  @Operation(
      summary = "Tao tai khoan thanh vien",
      description =
          "Tao tai khoan sinh vien bang username va email. "
              + "Mat khau phai tu 8 den 64 ky tu; username dai 3 den 30 ky tu.")
  @ApiResponses({
    @ApiResponse(responseCode = "201", description = "Da tao thanh vien"),
    @ApiResponse(responseCode = "400", description = "Du lieu dang ky khong hop le"),
    @ApiResponse(responseCode = "409", description = "Username hoac email da ton tai")
  })
  @PostMapping("/register")
  public ResponseEntity<?> register(
      @Valid @RequestBody RegisterRequest request,
      @RequestHeader(value = HttpHeaders.ACCEPT_LANGUAGE, required = false) String language) {
    RegistrationOutcome outcome =
        auth.register(
            new RegistrationData(
                request.fullName(), request.username(), request.email(), request.password()));
    if (!outcome.isRegistered()) {
      return conflict(outcome.conflictingField(), outcome.messageKey(), language);
    }
    return ResponseEntity.status(HttpStatus.CREATED).body(MemberResponse.of(outcome.member()));
  }

  private ResponseEntity<ApiError> conflict(String field, String key, String language) {
    String message = messages.get(key, language);
    return ResponseEntity.status(HttpStatus.CONFLICT)
        .body(new ApiError("IDENTITY_TAKEN", message, java.util.Map.of(field, message)));
  }
}
