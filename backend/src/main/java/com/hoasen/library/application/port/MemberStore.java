package com.hoasen.library.application.port;

import com.hoasen.library.model.Member;

/** Outbound port for member identity and borrowing state. */
public interface MemberStore {

  Member findById(String memberId);

  Member findByIdentifierIgnoreCase(String identifier);

  boolean usernameExistsIgnoreCase(String username);

  boolean emailExistsIgnoreCase(String email);

  Member save(Member member);
}
