package com.hoasen.library.repository;

import com.hoasen.library.application.port.MemberStore;
import com.hoasen.library.model.Member;
import com.hoasen.library.repository.jpa.MemberJpaRepository;
import org.springframework.stereotype.Repository;

/** JPA implementation of the member port. */
@Repository
public class DatabaseMemberRepository implements MemberStore {

  private final MemberJpaRepository jpa;

  public DatabaseMemberRepository(MemberJpaRepository jpa) {
    this.jpa = jpa;
  }

  @Override
  public Member findById(String memberId) {
    return jpa.findById(memberId).orElse(null);
  }

  @Override
  public Member findByIdentifierIgnoreCase(String identifier) {
    return jpa.findByMemberIdIgnoreCase(identifier)
        .or(() -> jpa.findByUsernameIgnoreCase(identifier))
        .or(() -> jpa.findByEmailIgnoreCase(identifier))
        .orElse(null);
  }

  @Override
  public boolean usernameExistsIgnoreCase(String username) {
    return jpa.existsByUsernameIgnoreCase(username);
  }

  @Override
  public boolean emailExistsIgnoreCase(String email) {
    return jpa.existsByEmailIgnoreCase(email);
  }

  @Override
  public Member save(Member member) {
    return jpa.save(member);
  }
}
