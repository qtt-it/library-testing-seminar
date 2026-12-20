package com.hoasen.library.repository.jpa;

import com.hoasen.library.model.Member;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberJpaRepository extends JpaRepository<Member, String> {

  Optional<Member> findByMemberIdIgnoreCase(String memberId);

  Optional<Member> findByUsernameIgnoreCase(String username);

  Optional<Member> findByEmailIgnoreCase(String email);

  boolean existsByUsernameIgnoreCase(String username);

  boolean existsByEmailIgnoreCase(String email);
}
