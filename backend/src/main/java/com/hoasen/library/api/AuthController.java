package com.hoasen.library.api;

import com.hoasen.library.api.dto.LoginRequest;
import com.hoasen.library.api.dto.MemberResponse;
import com.hoasen.library.model.Member;
import com.hoasen.library.repository.jpa.MemberJpaRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Dang nhap", description = "Xac thuc thanh vien")
public class AuthController {

    private final MemberJpaRepository members;

    public AuthController(MemberJpaRepository members) {
        this.members = members;
    }

    @Operation(
            summary = "Dang nhap bang ma thanh vien",
            description = "Ma thanh vien khong phan biet hoa thuong. "
                    + "Sai ma va sai mat khau tra ve cung mot ma loi, de "
                    + "khong lo thanh vien nao co that.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Dang nhap duoc"),
            @ApiResponse(responseCode = "400", description = "Bo trong ma hoac mat khau"),
            @ApiResponse(responseCode = "401", description = "Sai ma hoac sai mat khau")
    })
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {

        String id = req.memberId().trim().toUpperCase();
        Member member = members.findById(id).orElse(null);

        if (member == null || !member.getPassword().equals(req.password())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.ok(MemberResponse.of(member));
    }
}
