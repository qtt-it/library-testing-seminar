package com.hoasen.library.api;

import com.hoasen.library.api.dto.LoginRequest;
import com.hoasen.library.api.dto.MemberResponse;
import com.hoasen.library.model.Member;
import com.hoasen.library.repository.jpa.MemberJpaRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final MemberJpaRepository members;

    public AuthController(MemberJpaRepository members) {
        this.members = members;
    }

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
